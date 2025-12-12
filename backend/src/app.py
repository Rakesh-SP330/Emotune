from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import torch
from torchvision import transforms
from PIL import Image
import io
import os
from .config import Config
from .model import EmotionResNet
from .emotion_mapping import EmotionMapper
from .spotify_client import SpotifyClient

app = FastAPI(title="EmoTune API", description="Backend for EmoTune Music Recommender")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import cv2
import numpy as np
from contextlib import asynccontextmanager
from .chatbot import ChatbotService
from pydantic import BaseModel

# Global variables
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model = None
spotify_client = None
face_cascade = None
chatbot_service = None

class ChatRequest(BaseModel):
    message: str
    emotion: str
    history: list = []

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, spotify_client, face_cascade, chatbot_service
    
    # Initialize Spotify Client
    try:
        spotify_client = SpotifyClient()
        print("Spotify Client initialized.")
    except Exception as e:
        print(f"Warning: Spotify Client failed to initialize: {e}")

    # Initialize Model
    model = EmotionResNet().to(device)
    model_path = os.path.join(Config.MODELS_DIR, 'emotion_model.pth')
    
    if os.path.exists(model_path):
        try:
            model.load_state_dict(torch.load(model_path, map_location=device))
            model.eval()
            print(f"Model loaded from {model_path}")
        except Exception as e:
            print(f"Error loading model: {e}")
    else:
        print(f"Warning: Model not found at {model_path}. Using untrained model.")
        model.eval() # Set to eval mode anyway
    
    # Initialize Face Cascade
    try:
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        if face_cascade.empty():
            raise Exception("Failed to load Haar Cascade XML")
        print("Face Cascade initialized.")
    except Exception as e:
        print(f"Error loading Face Cascade: {e}")

    # Initialize Chatbot
    try:
        chatbot_service = ChatbotService()
    except Exception as e:
        print(f"Error loading Chatbot: {e}")

    yield
    # Clean up resources if needed

app = FastAPI(title="EmoTune API", description="Backend for EmoTune Music Recommender", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Image transformation for inference
transform = transforms.Compose([
    transforms.Grayscale(num_output_channels=1),
    transforms.Resize((48, 48)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.5], std=[0.5])
])

@app.get("/")
def read_root():
    return {"message": "Welcome to EmoTune API"}

@app.post("/recommend")
async def recommend_music(file: UploadFile = File(...)):
    if not model:
        raise HTTPException(status_code=503, detail="Model not initialized")
    if not spotify_client:
        raise HTTPException(status_code=503, detail="Spotify client not initialized")
    if not face_cascade:
        raise HTTPException(status_code=503, detail="Face detector not initialized")

    try:
        # 1. Read image
        image_data = await file.read()
        
        # 2. Convert to OpenCV format for Face Detection
        nparr = np.frombuffer(image_data, np.uint8)
        img_cv = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img_cv is None:
             print("Error: Failed to decode image")
             raise HTTPException(status_code=400, detail="Invalid image format")

        gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
        print(f"Processing image shape: {gray.shape}")

        # 3. Detect Faces
        # If image is very small (e.g. 48x48 from dataset), it's likely already a face crop.
        if gray.shape[0] < 64 or gray.shape[1] < 64:
            print("Image is small, assuming pre-cropped face.")
            face_roi = gray
        else:
            faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
            print(f"Faces detected: {len(faces)}")

            if len(faces) == 0:
                print("No face detected in the image.")
                raise HTTPException(status_code=400, detail="No face detected. Please ensure your face is clearly visible.")
            
            # 4. Crop the largest face
            (x, y, w, h) = max(faces, key=lambda f: f[2] * f[3])
            face_roi = gray[y:y+h, x:x+w]

        # 5. Convert cropped face to PIL Image for the model transform
        face_pil = Image.fromarray(face_roi)
        
        # Ensure image is valid
        img_tensor = transform(face_pil).unsqueeze(0).to(device)
        
        # 6. Predict emotion
        with torch.no_grad():
            outputs = model(img_tensor)
            probabilities = torch.nn.functional.softmax(outputs, dim=1)
            prob, predicted = torch.max(probabilities, 1)
            emotion_idx = predicted.item()
            emotion = Config.EMOTIONS[emotion_idx]
            confidence = prob.item()
        
        print(f"Detected Emotion: {emotion} ({confidence:.2f})")

        # 7. Run External APIs in Parallel (to reduce latency)
        import asyncio
        
        # Define genres first so it's available to the async function
        genres = EmotionMapper.get_genres_for_emotion(emotion)

        async def get_spotify_data():
            if spotify_client:
                return await asyncio.to_thread(spotify_client.get_recommendations, seed_genres=genres)
            return []

        async def get_chatbot_data():
            if chatbot_service:
                # Run both quote and message generation in parallel threads
                quote_task = asyncio.to_thread(chatbot_service.get_motivational_quote, emotion)
                msg_task = asyncio.to_thread(chatbot_service.get_initial_message, emotion)
                return await asyncio.gather(quote_task, msg_task)
            return ("Music is life.", f"I see you're feeling {emotion}.")

        # Execute both services concurrently
        tracks, (quote, initial_message) = await asyncio.gather(
            get_spotify_data(),
            get_chatbot_data()
        )
        
        # Encode cropped face for debugging
        _, buffer = cv2.imencode('.jpg', face_roi)
        import base64
        debug_face_b64 = base64.b64encode(buffer).decode('utf-8')

        return {
            "emotion": emotion,
            "confidence": confidence,
            "genres": genres,
            "tracks": tracks,
            "quote": quote,
            "initial_message": initial_message,
            "debug_face": f"data:image/jpeg;base64,{debug_face_b64}"
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error in recommendation: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat(request: ChatRequest):
    if not chatbot_service:
        raise HTTPException(status_code=503, detail="Chatbot service not initialized")
    
    response = chatbot_service.get_chat_response(request.history, request.message, request.emotion)
    return {"response": response}

if __name__ == "__main__":
    # Fix: Use the full package path 'backend.src.app:app'
    uvicorn.run("backend.src.app:app", host="0.0.0.0", port=8000, reload=True)

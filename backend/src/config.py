import os

class Config:
    # Data paths
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    DATA_DIR = os.path.join(BASE_DIR, 'data')
    DATASET_PATH = os.path.join(DATA_DIR, 'fer2013.csv')
    MODELS_DIR = os.path.join(BASE_DIR, 'models')
    
    # Model parameters
    IMG_SIZE = 48
    BATCH_SIZE = 64
    EPOCHS = 50
    LEARNING_RATE = 0.001
    NUM_CLASSES = 7
    
    # Emotion labels
    EMOTIONS = {
        0: 'Angry',
        1: 'Disgust',
        2: 'Fear',
        3: 'Happy',
        4: 'Sad',
        5: 'Surprise',
        6: 'Neutral'
    }
    
    # Spotify API (to be filled later)
    SPOTIFY_CLIENT_ID = os.getenv('SPOTIFY_CLIENT_ID')
    SPOTIFY_CLIENT_SECRET = os.getenv('SPOTIFY_CLIENT_SECRET')

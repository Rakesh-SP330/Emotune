import google.generativeai as genai
import os
from .config import Config

class ChatbotService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            print("Warning: GEMINI_API_KEY not found in environment variables.")
            self.model = None
        else:
            genai.configure(api_key=api_key)
            try:
                # Use the verified working model
                self.model = genai.GenerativeModel('models/gemini-2.5-flash')
                print("Gemini Chatbot initialized with models/gemini-2.5-flash")
            except Exception as e:
                print(f"Error initializing Gemini: {e}")
                self.model = None

    def get_motivational_quote(self, emotion):
        if not self.model:
            return "Keep smiling! (Gemini API key missing)"
        
        prompt = f"Give me a short, unique, and powerful motivational quote for someone who is feeling {emotion}. Do not use quotes, just the text."
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Error generating quote: {e}")
            return "Music is the best medicine."

    def get_initial_message(self, emotion):
        if not self.model:
            return f"I see you're feeling {emotion}. Want to talk?"

        prompt = f"Generate a short, empathetic, and inviting opening message for a chatbot conversation with a user who is feeling {emotion}. Keep it under 15 words."
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Error generating message: {e}")
            return f"I'm here if you want to talk about feeling {emotion}."

    def get_chat_response(self, history, user_input, emotion):
        if not self.model:
            return "I can't chat right now because my brain (API key) is missing."

        # Construct a simple prompt with context
        # In a real app, we would use the chat history object provided by Gemini
        context = f"The user is currently feeling {emotion}. You are an empathetic AI companion named EmoTune. Be supportive, kind, and brief."
        
        full_prompt = f"{context}\n\nUser: {user_input}\nAI:"
        
        try:
            response = self.model.generate_content(full_prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Error generating chat response: {e}")
            return "I'm having trouble understanding. Can you say that again?"

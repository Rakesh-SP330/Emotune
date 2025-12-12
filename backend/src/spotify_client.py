import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
from .config import Config
import os
from dotenv import load_dotenv

load_dotenv()

class SpotifyClient:
    def __init__(self):
        self.client_id = os.getenv('SPOTIFY_CLIENT_ID')
        self.client_secret = os.getenv('SPOTIFY_CLIENT_SECRET')
        
        if not self.client_id or not self.client_secret:
            raise ValueError("Spotify credentials not found in environment variables.")
            
        self.client_credentials_manager = SpotifyClientCredentials(
            client_id=self.client_id,
            client_secret=self.client_secret
        )
        self.sp = spotipy.Spotify(client_credentials_manager=self.client_credentials_manager)

    def get_recommendations(self, seed_genres, limit=10):
        for attempt in range(2):
            try:
                results = self.sp.recommendations(seed_genres=seed_genres, limit=limit)
                tracks = []
                for track in results['tracks']:
                    tracks.append({
                        'name': track['name'],
                        'artist': track['artists'][0]['name'],
                        'album': track['album']['name'],
                        'image': track['album']['images'][0]['url'] if track['album']['images'] else None,
                        'preview_url': track['preview_url'],
                        'external_url': track['external_urls']['spotify'],
                        'id': track['id']
                    })
                return tracks
            except Exception as e:
                print(f"Attempt {attempt+1}/2 failed: {e}")
                if attempt == 1: # Last attempt
                    print("Falling back to search...")
                    break
                import time
                time.sleep(0.2) # Wait 0.2 second before retrying

        # Fallback to search if recommendations fail
        try:
            # Fallback: Search for tracks with the first genre
            query = f"genre:{seed_genres[0]}"
            results = self.sp.search(q=query, limit=limit, type='track')
            tracks = []
            for track in results['tracks']['items']:
                tracks.append({
                    'name': track['name'],
                    'artist': track['artists'][0]['name'],
                    'album': track['album']['name'],
                    'image': track['album']['images'][0]['url'] if track['album']['images'] else None,
                    'preview_url': track['preview_url'],
                    'external_url': track['external_urls']['spotify'],
                    'id': track['id']
                })
            return tracks
        except Exception as search_error:
            print(f"Error searching tracks: {search_error}")
            return []

    def search_track(self, query, limit=5):
        try:
            results = self.sp.search(q=query, limit=limit, type='track')
            return results['tracks']['items']
        except Exception as e:
            print(f"Error searching track: {e}")
            return []

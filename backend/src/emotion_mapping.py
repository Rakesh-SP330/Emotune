class EmotionMapper:
    # Mapping emotions to Spotify seed genres
    GENRE_MAPPING = {
        'Angry': ['metal', 'rock'],
        'Disgust': ['heavy-metal'],
        'Fear': ['classical', 'ambient'],
        'Happy': ['pop', 'dance', 'happy'],
        'Sad': ['sad', 'piano', 'acoustic'],
        'Surprise': ['electronic', 'techno'],
        'Neutral': ['classical', 'ambient']
    }

    @staticmethod
    def get_genres_for_emotion(emotion):
        """
        Returns a list of genres suitable for the detected emotion.
        """
        return EmotionMapper.GENRE_MAPPING.get(emotion, ['pop']) # Default to pop

    @staticmethod
    def get_energy_valence_target(emotion):
        """
        Returns target energy and valence for Spotify recommendations based on emotion.
        (Optional: for more fine-grained recommendations)
        """
        targets = {
            'Angry': {'min_energy': 0.7, 'min_valence': 0.0, 'max_valence': 0.4},
            'Happy': {'min_energy': 0.6, 'min_valence': 0.7},
            'Sad': {'max_energy': 0.4, 'max_valence': 0.3},
            'Neutral': {'target_energy': 0.5, 'target_valence': 0.5},
            # Add others as needed
        }
        return targets.get(emotion, {})

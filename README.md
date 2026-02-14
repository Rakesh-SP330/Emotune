# Emotune: AI-Based Emotion-Aware Music Recommender

Emotune is an innovative web application that recommends music based on your current facial emotion. It uses computer vision and deep learning to detect your mood and integrates with Spotify to play tracks that match your vibe.

## 🚀 Features

- **Real-time Emotion Detection**: Uses your webcam to analyze facial expressions.
- **AI-Powered Recommendations**: Maps emotions (Happy, Sad, Angry, etc.) to specific music genres.
- **Spotify Integration**: Connects to your Spotify account to play recommended tracks.
- **Mood History & Analytics**: Tracks your mood over time with interactive charts.
- **AI Chatbot**: A supportive chatbot that responds based on your detected emotion.

## 🛠️ Tech Stack

- **Frontend**: React, TensorFlow.js (for client-side options), Vite, Tailwind CSS.
- **Backend**: Python, FastAPI, PyTorch (for emotion model), OpenCV.
- **Database**: Firebase (for user history and auth).
- **External APIs**: Spotify Web API.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Python 3.8+**
- **Node.js 14+** (and npm)
- **Git**

---

## ⚙️ Installation & Setup

Follow these steps to set up the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Rakesh-SP330/Emotune.git
cd Emotune
```

### 2. Backend Setup

It is recommended to use a virtual environment to manage dependencies.

**Create and Activate Virtual Environment:**

*   **Windows:**
    ```bash
    python -m venv venv
    .\venv\Scripts\activate
    ```
*   **macOS/Linux:**
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```

**Install Python Dependencies:**

```bash
pip install -r requirements.txt
```

**Environment Variables:**
Create a `.env` file in the `backend/` directory (or root, depending on your config) and add your Spotify credentials:
```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

**Install Node Dependencies:**

```bash
npm install
```

---

## ▶️ Running the Application

You need to run both the backend and frontend servers.

### 1. Start the Backend Server

Open a terminal at the **project root** (make sure your venv is activated):

```bash
# Run from the root directory
python -m backend.src.app
```
*The backend API will start at `http://localhost:8000`*

### 2. Start the Frontend Development Server

Open a **new** terminal, navigate to the `frontend` folder, and run:

```bash
cd frontend
npm run dev
```
*The application should now be running at `http://localhost:5173` (or similar).*

---

## 🧪 Troubleshooting

**Issue: "Module not found" in Python**
*   Make sure you are running the python command from the **root** directory of the project, not inside `backend/`.
*   Use `python -m backend.src.app` instead of running the script directly.

**Issue: Spotify Authentication Error**
*   Ensure your `.env` file has the correct Client ID and Secret.
*   Make sure you have added `http://localhost:8000/callback` (or your specific redirect URI) to your Spotify Dashboard settings.

---

## 🤝 Contributing

1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

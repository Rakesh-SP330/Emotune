import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import type { User } from 'firebase/auth';
import { saveEmotion } from '../services/historyService';
import WebcamCapture from '../components/WebcamCapture';
import MusicPlayer from '../components/MusicPlayer';
import ChatInterface from '../components/ChatInterface';
import ImageUpload from '../components/ImageUpload';
import { Sparkles, Quote, Camera, Upload, LogOut, BarChart2 } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';

interface RecommendationResponse {
    emotion: string;
    confidence: number;
    genres: string[];
    tracks: any[];
    quote: string;
    initial_message: string;
    debug_face?: string;
}

interface HomePageProps {
    user: User;
}

export default function HomePage({ user }: HomePageProps) {
    const navigate = useNavigate();
    const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCameraMode, setIsCameraMode] = useState(true);

    const handleCapture = async (imageSrc: string) => {
        setIsProcessing(true);
        setError(null);

        try {
            const response = await fetch(imageSrc);
            const blob = await response.blob();
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });

            const formData = new FormData();
            formData.append('file', file);

            const apiResponse = await axios.post('http://localhost:8000/recommend', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const data = apiResponse.data;
            setRecommendation(data);
            setIsProcessing(false);

            if (user) {
                saveEmotion(user.uid, data.emotion, data.confidence, data.quote).catch(console.error);
            }

        } catch (err: any) {
            setIsProcessing(false);
            console.error(err);
            if (err.response && err.response.status === 400) {
                setError('No face detected. Please ensure your face is clearly visible.');
            } else {
                setError('Failed to analyze emotion. Please ensure the backend is running.');
            }
        }
    };

    const handleSignOut = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-950 text-white p-4 md:p-8">
            {recommendation && (
                <ChatInterface
                    emotion={recommendation.emotion}
                    initialMessage={recommendation.initial_message}
                />
            )}

            <div className="w-[95%] mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
                            <Sparkles size={32} className="text-white" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200">
                            EmoTune
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/analytics')}
                            className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium"
                        >
                            <BarChart2 size={18} />
                            Analytics
                        </button>

                        <div className="hidden md:block text-right border-l border-white/10 pl-4">
                            <p className="text-xs text-gray-400">Logged in as</p>
                            <p className="text-sm font-semibold">{user.displayName || user.email?.split('@')[0]}</p>
                        </div>
                        <button
                            onClick={handleSignOut}
                            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-gray-300 hover:text-white"
                            title="Sign Out"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>

                <main className="space-y-12 pb-20">
                    <section className="text-center space-y-6">
                        <h2 className="text-xl text-gray-300">
                            Let your face choose the music.
                        </h2>

                        <button
                            onClick={() => navigate('/analytics')}
                            className="md:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors font-medium mb-4"
                        >
                            <BarChart2 size={18} />
                            View Emotion Analytics
                        </button>

                        <div className="flex justify-center gap-4 mb-8">
                            <button
                                onClick={() => {
                                    setIsCameraMode(true);
                                    setIsProcessing(false);
                                }}
                                className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${isCameraMode
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                    }`}
                            >
                                <Camera size={18} />
                                Live Camera
                            </button>
                            <button
                                onClick={() => {
                                    setIsCameraMode(false);
                                    setIsProcessing(false);
                                }}
                                className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${!isCameraMode
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                    }`}
                            >
                                <Upload size={18} />
                                Upload Image
                            </button>
                        </div>

                        {isCameraMode ? (
                            <WebcamCapture
                                onCapture={handleCapture}
                                onRetake={() => {
                                    setRecommendation(null);
                                    setIsProcessing(false);
                                }}
                                isProcessing={isProcessing}
                            />
                        ) : (
                            <ImageUpload
                                onCapture={handleCapture}
                                onReset={() => {
                                    setRecommendation(null);
                                    setIsProcessing(false);
                                }}
                                isProcessing={isProcessing}
                            />
                        )}

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 max-w-md mx-auto mt-4">
                                {error}
                            </div>
                        )}

                        {recommendation?.debug_face && (
                            <div className="mt-4 flex flex-col items-center animate-in fade-in slide-in-from-top-4">
                                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-semibold">AI Vision (Debug)</p>
                                <div className="w-24 h-24 rounded-xl overflow-hidden border-2 border-indigo-500/30 shadow-lg">
                                    <img src={recommendation.debug_face} alt="AI Crop" className="w-full h-full object-cover grayscale" />
                                </div>
                                <p className="text-[10px] text-gray-600 mt-1">This is the exact image the model analyzed.</p>
                            </div>
                        )}
                    </section>

                    {recommendation && (
                        <section className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8">
                            <div className="max-w-2xl mx-auto text-center p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                                <Quote className="w-8 h-8 text-indigo-400 mx-auto mb-4 opacity-50" />
                                <p className="text-xl md:text-2xl font-light italic text-gray-200">
                                    "{recommendation.quote}"
                                </p>
                            </div>

                            <MusicPlayer
                                emotion={recommendation.emotion}
                                confidence={recommendation.confidence}
                                tracks={recommendation.tracks}
                            />
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
}

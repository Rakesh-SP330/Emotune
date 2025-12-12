import React from 'react';
import { Music } from 'lucide-react';

interface Track {
    id: string;
    name: string;
    artist: string;
    album: string;
    image: string | null;
    external_url: string;
}

interface MusicPlayerProps {
    emotion: string;
    confidence: number;
    tracks: Track[];
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ emotion, confidence, tracks }) => {
    return (
        <div className="w-full max-w-4xl mx-auto mt-8 p-6 bg-gray-800/50 backdrop-blur-sm rounded-3xl border border-gray-700">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">
                    Detected Mood: <span className="text-indigo-400">{emotion}</span>
                </h2>
                <p className="text-gray-400 text-sm">
                    Confidence: {(confidence * 100).toFixed(1)}%
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tracks.length === 0 ? (
                    <div className="col-span-full text-center text-gray-400 py-8">
                        <p>No recommendations found for this mood.</p>
                    </div>
                ) : (
                    tracks.map((track) => (
                        <div
                            key={track.id}
                            className="bg-gray-900/60 rounded-xl p-4 hover:bg-gray-800/80 transition-all group border border-gray-800 hover:border-indigo-500/30"
                        >
                            <div className="w-full h-20 mb-2">
                                <iframe
                                    src={`https://open.spotify.com/embed/track/${track.id}?utm_source=generator&theme=0`}
                                    width="100%"
                                    height="80"
                                    frameBorder="0"
                                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                    loading="lazy"
                                    className="rounded-lg"
                                ></iframe>
                            </div>

                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-semibold text-white truncate w-40">{track.name}</h3>
                                    <p className="text-sm text-gray-400 truncate w-40">{track.artist}</p>
                                </div>
                                <a
                                    href={track.external_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-indigo-400 hover:text-indigo-300"
                                >
                                    Open
                                </a>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MusicPlayer;

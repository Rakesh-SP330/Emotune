import React, { useRef, useCallback, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw } from 'lucide-react';

interface WebcamCaptureProps {
    onCapture: (imageSrc: string) => Promise<void>;
    onRetake?: () => void;
    isProcessing: boolean;
}

const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onRetake, isProcessing }) => {
    const webcamRef = useRef<Webcam>(null);
    const [imgSrc, setImgSrc] = useState<string | null>(null);

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc) {
            setImgSrc(imageSrc);
            onCapture(imageSrc);
        }
    }, [onCapture]);

    const retake = () => {
        setImgSrc(null);
        if (onRetake) onRetake();
    };

    return (
        <div className="flex flex-col items-center gap-4 w-full max-w-3xl mx-auto">
            <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
                {imgSrc ? (
                    <img src={imgSrc} alt="Captured" className="w-full h-full object-cover" />
                ) : (
                    <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        className="w-full h-full object-cover"
                        videoConstraints={{ facingMode: "user" }}
                    />
                )}
            </div>

            <div className="flex gap-4">
                {imgSrc ? (
                    <button
                        onClick={retake}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-full transition-all font-semibold"
                    >
                        <RefreshCw size={20} />
                        Retake
                    </button>
                ) : (
                    <button
                        onClick={capture}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all font-semibold shadow-lg shadow-indigo-500/30"
                        disabled={isProcessing}
                    >
                        <Camera size={20} />
                        {isProcessing ? 'Processing...' : 'Capture Emotion'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default WebcamCapture;

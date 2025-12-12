import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

interface ImageUploadProps {
    onCapture: (imageSrc: string) => Promise<void>;
    onReset?: () => void;
    isProcessing: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onCapture, onReset, isProcessing }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isAnalyzed, setIsAnalyzed] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setPreview(result);
                setIsAnalyzed(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const clearImage = () => {
        setPreview(null);
        setIsAnalyzed(false);
        if (onReset) onReset();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const triggerFileSelect = () => {
        clearImage();
        setTimeout(() => {
            fileInputRef.current?.click();
        }, 100);
    };

    const handleAnalyze = async () => {
        if (preview) {
            await onCapture(preview);
            setIsAnalyzed(true);
        }
    };

    return (
        <div className="flex flex-col items-center gap-4 w-full max-w-3xl mx-auto">
            <div
                className={`relative w-full aspect-video bg-black/20 rounded-2xl overflow-hidden shadow-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center
                    ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-600 hover:border-gray-500'}
                    ${preview ? 'border-none' : ''}
                `}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
            >
                {preview ? (
                    <>
                        <img src={preview} alt="Preview" className="w-full h-full object-contain" />
                        <button
                            onClick={clearImage}
                            className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </>
                ) : (
                    <div className="text-center p-6 space-y-4">
                        <div className="w-16 h-16 mx-auto bg-gray-800 rounded-full flex items-center justify-center">
                            <Upload className="text-gray-400" size={32} />
                        </div>
                        <div>
                            <p className="text-lg font-medium text-gray-200">Drag & Drop an image</p>
                            <p className="text-sm text-gray-400">or click to browse</p>
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
                        >
                            Select File
                        </button>
                    </div>
                )}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={onSelectFile}
                    accept="image/*"
                    className="hidden"
                />
            </div>

            {preview && (
                isAnalyzed && !isProcessing ? (
                    <button
                        onClick={triggerFileSelect}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-full transition-all font-semibold shadow-lg"
                    >
                        <Upload size={20} />
                        Reupload Image
                    </button>
                ) : (
                    <button
                        onClick={handleAnalyze}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all font-semibold shadow-lg shadow-indigo-500/30"
                        disabled={isProcessing}
                    >
                        <ImageIcon size={20} />
                        {isProcessing ? 'Processing...' : 'Analyze Image'}
                    </button>
                )
            )}
        </div>
    );
};

export default ImageUpload;

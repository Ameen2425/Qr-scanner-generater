import React, { useState, useRef } from 'react';
import QRCode from 'react-qr-code';
import { Download, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const QRGenerator = ({ onGenerate }) => {
    const [text, setText] = useState('');
    const qrRef = useRef(null);

    const handleDownload = () => {
        const svg = qrRef.current.querySelector('svg');
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL('image/png');
            const downloadLink = document.createElement('a');
            downloadLink.download = `qrcode-${Date.now()}.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim()) {
            onGenerate(text);
        }
    };

    return (
        <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto">
            <div
                ref={qrRef}
                className="bg-white p-6 rounded-2xl shadow-xl shadow-purple-500/10 border-4 border-white"
            >
                <QRCode
                    value={text || "https://example.com"}
                    size={250}
                    level="H"
                    className="w-full h-full"
                />
            </div>

            <form onSubmit={handleSubmit} className="w-full space-y-4">
                <div className="relative">
                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter text or URL"
                        className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={handleDownload}
                        className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-gray-700"
                    >
                        <Download size={20} />
                        Download
                    </button>
                    {/* Add to history button or auto-add? */}
                </div>
            </form>
        </div>
    );
};

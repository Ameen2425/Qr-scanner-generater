import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, StopCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const QRScanner = ({ onScan }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [activeCamera, setActiveCamera] = useState(null);
    const scannerRef = useRef(null);
    const html5QrCode = useRef(null);

    useEffect(() => {
        // Get available cameras
        Html5Qrcode.getCameras().then(devices => {
            if (devices && devices.length) {
                setCameras(devices);
                setActiveCamera(devices[0].id);
            }
        }).catch(err => {
            console.error("Error getting cameras", err);
            setError("Could not access camera. Please ensure permissions are granted.");
        });

        return () => {
            if (html5QrCode.current && isScanning) {
                html5QrCode.current.stop().catch(console.error);
            }
        };
    }, []);

    const startScanning = async () => {
        setError(null);
        try {
            if (!html5QrCode.current) {
                html5QrCode.current = new Html5Qrcode("reader");
            }

            await html5QrCode.current.start(
                activeCamera || { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0,
                    formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
                },
                (decodedText, decodedResult) => {
                    onScan(decodedText);
                    // Optional: Stop after scan?
                    // stopScanning();
                },
                (errorMessage) => {
                    // parse error, ignore it.
                }
            );
            setIsScanning(true);
        } catch (err) {
            console.error(err);
            setError("Failed to start scanner.");
            setIsScanning(false);
        }
    };

    const stopScanning = async () => {
        if (html5QrCode.current) {
            try {
                await html5QrCode.current.stop();
                setIsScanning(false);
            } catch (err) {
                console.error("Failed to stop scanner", err);
            }
        }
    };

    return (
        <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
            <div className="relative w-full aspect-square bg-black rounded-3xl overflow-hidden border-4 border-gray-800 shadow-2xl">
                <div id="reader" className="w-full h-full"></div>

                {!isScanning && !error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900/90">
                        <Camera size={48} className="text-gray-600 mb-2" />
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 text-red-400 p-6 text-center">
                        <AlertCircle size={48} className="mb-2" />
                        <p>{error}</p>
                    </div>
                )}

                {/* Overlay when scanning */}
                {isScanning && (
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-scan"></div>
                        {/* Corner markers */}
                        <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-purple-500 rounded-tl-xl"></div>
                        <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-purple-500 rounded-tr-xl"></div>
                        <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-purple-500 rounded-bl-xl"></div>
                        <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-purple-500 rounded-br-xl"></div>
                    </div>
                )}
            </div>

            <div className="flex gap-4 w-full">
                {!isScanning ? (
                    <button
                        onClick={startScanning}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-purple-900/20 transition-all flex items-center justify-center gap-2"
                    >
                        <Camera size={20} />
                        Start Camera
                    </button>
                ) : (
                    <button
                        onClick={stopScanning}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-900/20 transition-all flex items-center justify-center gap-2"
                    >
                        <StopCircle size={20} />
                        Stop Camera
                    </button>
                )}

                {cameras.length > 1 && (
                    <button
                        onClick={() => {
                            // Toggle camera logic
                            const currentIndex = cameras.findIndex(c => c.id === activeCamera);
                            const nextIndex = (currentIndex + 1) % cameras.length;
                            setActiveCamera(cameras[nextIndex].id);
                            // If scanning, restart
                            if (isScanning) {
                                stopScanning().then(() => {
                                    // Delay slightly?
                                    setTimeout(startScanning, 200);
                                });
                            }
                        }}
                        className="bg-gray-800 hover:bg-gray-700 text-white p-4 rounded-xl border border-gray-700 transition-all"
                    >
                        <RefreshCw size={20} />
                    </button>
                )}
            </div>

            <p className="text-gray-500 text-sm text-center">
                Note: Ensure you have granted camera permissions.
            </p>
        </div>
    );
};

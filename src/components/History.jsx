import React from 'react';
import { Trash2, Copy, ExternalLink, QrCode, Scan } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const History = ({ history, onDelete, onClear }) => {
    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        // You could add a toast notification here
    };

    if (history.length === 0) {
        return (
            <div className="text-center py-10 text-gray-400">
                <p>No history yet.</p>
            </div>
        );
    }

    return (
        <div className="mt-6 w-full max-w-md mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">History</h2>
                <button
                    onClick={onClear}
                    className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1"
                >
                    <Trash2 size={14} /> Clear All
                </button>
            </div>

            <div className="space-y-3">
                <AnimatePresence>
                    {history.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-4 rounded-xl flex items-center justify-between group"
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <div className={`p-2 rounded-lg ${item.type === 'scan' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                                    {item.type === 'scan' ? <Scan size={18} /> : <QrCode size={18} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-gray-200 truncate">{item.text}</p>
                                    <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => copyToClipboard(item.text)}
                                    className="p-1.5 hover:bg-gray-700 rounded-md text-gray-400 hover:text-white"
                                    title="Copy"
                                >
                                    <Copy size={16} />
                                </button>
                                {item.text.startsWith('http') && (
                                    <a
                                        href={item.text}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1.5 hover:bg-gray-700 rounded-md text-gray-400 hover:text-white"
                                        title="Open URL"
                                    >
                                        <ExternalLink size={16} />
                                    </a>
                                )}
                                <button
                                    onClick={() => onDelete(item.id)}
                                    className="p-1.5 hover:bg-red-500/10 rounded-md text-gray-400 hover:text-red-400"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

import React, { useState, useEffect } from 'react';
import { QRScanner } from './components/QRScanner';
import { QRGenerator } from './components/QRGenerator';
import { History } from './components/History';
import { Scan, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [activeTab, setActiveTab] = useState('scan');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('qr-history');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('qr-history', JSON.stringify(history));
  }, [history]);

  const handleScan = (decodedText) => {
    // Prevent duplicate consecutive scans
    setHistory(prev => {
      if (prev.length > 0 && prev[0].text === decodedText && prev[0].type === 'scan') {
        return prev;
      }
      return [{
        id: Date.now(),
        text: decodedText,
        type: 'scan',
        timestamp: Date.now()
      }, ...prev];
    });
  };

  const handleGenerate = (text) => {
    setHistory(prev => [{
      id: Date.now(),
      text,
      type: 'generate',
      timestamp: Date.now()
    }, ...prev]);
  };

  const clearHistory = () => setHistory([]);
  const deleteHistoryItem = (id) => setHistory(prev => prev.filter(item => item.id !== id));

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-2xl">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-black bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 text-transparent bg-clip-text mb-2">
            QR Master
          </h1>
          <p className="text-gray-400">Scan & Generate QR Codes Instantly</p>
        </header>

        <div className="bg-gray-900/50 backdrop-blur-xl p-2 rounded-2xl flex p-1 mb-8 border border-gray-800">
          <button
            onClick={() => setActiveTab('scan')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${activeTab === 'scan'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-900/20'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
          >
            <Scan size={20} />
            Scanner
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${activeTab === 'generate'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-900/20'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
          >
            <QrCode size={20} />
            Generator
          </button>
        </div>

        <div className="relative min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === 'scan' ? (
              <motion.div
                key="scan"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <QRScanner onScan={handleScan} />
              </motion.div>
            ) : (
              <motion.div
                key="generate"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <QRGenerator onGenerate={handleGenerate} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-12 border-t border-gray-800 pt-8">
          <History
            history={history}
            onDelete={deleteHistoryItem}
            onClear={clearHistory}
          />
        </div>
      </div>
    </div>
  );
}

export default App;

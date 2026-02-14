import React, { useState } from 'react';
import { Zap, ArrowRight, AtSign, User } from 'lucide-react';
import { motion } from 'framer-motion';

interface AuthScreenProps {
  onLogin: (name: string, handle: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [step, setStep] = useState<'welcome' | 'form'>('welcome');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && handle) {
      onLogin(name, handle);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-nebula-600/20 rounded-full blur-[128px] animate-pulse"></div>
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[96px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl shadow-nebula-900/50"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-nebula-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-nebula-500/30 mb-6 rotate-3">
             <Zap size={32} fill="white" className="text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Enter Nebula
          </h1>
          <p className="text-gray-400 mt-2">The social network of the future.</p>
        </div>

        {step === 'welcome' ? (
             <div className="space-y-4">
                <button 
                    onClick={() => setStep('form')}
                    className="w-full py-4 bg-white text-black font-bold text-lg rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                >
                    Get Started <ArrowRight size={20} />
                </button>
                <div className="text-xs text-gray-500 text-center mt-4">
                    By entering, you agree to the galactic terms of service.
                </div>
             </div>
        ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Identity</label>
                    <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-nebula-400 transition-colors" size={20} />
                        <input 
                            type="text" 
                            placeholder="Display Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:border-nebula-500/50 focus:bg-white/10 transition-all"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Handle</label>
                    <div className="relative group">
                        <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-nebula-400 transition-colors" size={20} />
                        <input 
                            type="text" 
                            placeholder="username"
                            value={handle}
                            onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:border-nebula-500/50 focus:bg-white/10 transition-all font-mono"
                            required
                        />
                    </div>
                </div>

                <button 
                    type="submit"
                    className="w-full py-4 mt-4 bg-gradient-to-r from-nebula-600 to-nebula-500 hover:from-nebula-500 hover:to-nebula-400 text-white font-bold text-lg rounded-xl shadow-lg shadow-nebula-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                >
                    Create Signal
                </button>
                
                <button 
                    type="button" 
                    onClick={() => setStep('welcome')}
                    className="w-full py-2 text-sm text-gray-500 hover:text-gray-300"
                >
                    Back
                </button>
            </form>
        )}
      </motion.div>
    </div>
  );
};

export default AuthScreen;
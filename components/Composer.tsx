import React, { useState } from 'react';
import { User, Tweet } from '../types';
import { Image, X, Sparkles, Loader2, Eye, Send, MessageCircle } from 'lucide-react';
import { checkVibe, visualizeTweet } from '../services/geminiService';

interface ComposerProps {
  currentUser: User;
  onTweet: (content: string, imageUrl?: string, sentiment?: string) => void;
  onClose: () => void;
  replyingTo?: Tweet | null;
}

const Composer: React.FC<ComposerProps> = ({ currentUser, onTweet, onClose, replyingTo }) => {
  const [content, setContent] = useState('');
  const [isVibing, setIsVibing] = useState(false);
  const [vibeResult, setVibeResult] = useState<string | null>(null);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleVibeCheck = async () => {
    if (!content.trim()) return;
    setIsVibing(true);
    const vibe = await checkVibe(content);
    setVibeResult(vibe);
    setIsVibing(false);
  };

  const handleVisualize = async () => {
    if (!content.trim()) return;
    setIsVisualizing(true);
    const image = await visualizeTweet(content);
    if (image) setGeneratedImage(image);
    setIsVisualizing(false);
  };

  const handleSubmit = () => {
    if (!content.trim()) return;
    onTweet(content, generatedImage || undefined, vibeResult || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg glass-panel rounded-3xl overflow-hidden shadow-2xl animate-twinkle">
        <div className="p-4 flex justify-between items-center border-b border-white/5">
            <h3 className="font-bold text-white flex items-center gap-2">
                {replyingTo ? (
                    <>
                        <MessageCircle size={18} className="text-nebula-400" />
                        Replying to @{replyingTo.author.handle}
                    </>
                ) : (
                    "New Transmission"
                )}
            </h3>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} className="text-gray-400" />
            </button>
        </div>
        
        <div className="p-6">
            {replyingTo && (
                <div className="mb-4 pl-4 border-l-2 border-white/20 text-sm text-gray-400 italic">
                    "{replyingTo.content.substring(0, 60)}{replyingTo.content.length > 60 && '...'}"
                </div>
            )}
            <div className="flex gap-4">
                <img 
                src={currentUser.avatar} 
                alt="User" 
                className="w-10 h-10 rounded-xl object-cover border border-white/20"
                />
                <textarea
                    autoFocus
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={replyingTo ? "Write your reply..." : "Broadcast your thoughts to the Nebula..."}
                    className="flex-1 bg-transparent text-lg text-white placeholder-gray-500 border-none focus:ring-0 resize-none h-32 no-scrollbar outline-none"
                />
            </div>

            {/* Attachments Area */}
            {(vibeResult || generatedImage) && (
                <div className="ml-14 mt-2 space-y-3">
                    {vibeResult && (
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-nebula-900/50 to-purple-900/50 text-nebula-200 text-xs px-3 py-1.5 rounded-lg border border-white/10">
                            <Sparkles size={12} />
                            <span>Vibe Detected: {vibeResult}</span>
                            <button onClick={() => setVibeResult(null)} className="ml-2 hover:text-white">×</button>
                        </div>
                    )}
                    {generatedImage && (
                        <div className="relative group w-fit">
                            <img src={generatedImage} alt="AI Visual" className="h-40 rounded-xl border border-white/10 shadow-lg" />
                            <button 
                                onClick={() => setGeneratedImage(null)}
                                className="absolute top-2 right-2 bg-black/60 rounded-full p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* Toolbar */}
        <div className="p-4 bg-black/20 flex justify-between items-center border-t border-white/5">
            <div className="flex gap-2">
                <ToolButton 
                    onClick={handleVisualize} 
                    loading={isVisualizing} 
                    icon={<Eye size={18} />} 
                    label="Visualize" 
                    disabled={!content.trim()}
                />
                 <ToolButton 
                    onClick={handleVibeCheck} 
                    loading={isVibing} 
                    icon={<Sparkles size={18} />} 
                    label="Vibe Check" 
                    disabled={!content.trim()}
                />
                 <ToolButton 
                    onClick={() => {}} 
                    icon={<Image size={18} />} 
                    disabled={false}
                />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!content.trim()}
              className="flex items-center gap-2 bg-nebula-600 hover:bg-nebula-500 disabled:bg-gray-800 disabled:text-gray-500 text-white font-bold py-2 px-6 rounded-xl transition-all shadow-lg shadow-nebula-900/20"
            >
              <span>{replyingTo ? 'Reply' : 'Transmit'}</span>
              <Send size={16} />
            </button>
        </div>
      </div>
    </div>
  );
};

const ToolButton = ({ onClick, loading, icon, label, disabled }: any) => (
    <button 
        onClick={onClick}
        disabled={disabled}
        className="p-2.5 rounded-lg hover:bg-white/10 text-nebula-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
        title={label}
    >
        {loading ? <Loader2 size={18} className="animate-spin" /> : icon}
    </button>
);

export default Composer;
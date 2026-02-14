import React, { useState } from 'react';
import { Tweet, User } from '../types';
import { Star, MessageCircle, Repeat, Share2, Zap, Trash2 } from 'lucide-react';
import { generateDebate } from '../services/geminiService';
import { toggleLikeTweet, deleteTweet, retweetTweet } from '../utils/storage';

interface TweetCardProps {
  tweet: Tweet;
  currentUser: User;
  onUpdate: () => void; 
  onReply: (tweet: Tweet) => void;
}

const TweetCard: React.FC<TweetCardProps> = ({ tweet, currentUser, onUpdate, onReply }) => {
  const [debateResponse, setDebateResponse] = useState<string | null>(tweet.debateContext || null);
  const [isDebating, setIsDebating] = useState(false);
  
  const isLiked = tweet.likedBy?.includes(currentUser.id);
  const isOwner = tweet.authorId === currentUser.id;

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleLikeTweet(tweet.id, currentUser.id);
    onUpdate();
  };

  const handleRetweet = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await retweetTweet(tweet.id);
    onUpdate();
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this transmission?")) {
        await deleteTweet(tweet.id);
        onUpdate();
    }
  };

  const handleDebate = async () => {
    if (debateResponse) {
      setDebateResponse(null); 
      return;
    }
    setIsDebating(true);
    const response = await generateDebate(tweet.content);
    setDebateResponse(response);
    setIsDebating(false);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 mb-4 transition-all duration-300 hover:shadow-nebula-500/10 hover:shadow-lg group">
      <div className="flex gap-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="relative">
            <img 
              src={tweet.author.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Unknown'} 
              alt={tweet.author.name} 
              className="w-12 h-12 rounded-xl object-cover border-2 border-white/10"
            />
            {tweet.authorId === 'u_system' && (
                <div className="absolute -bottom-1 -right-1 bg-nebula-500 rounded-full p-0.5 border border-black">
                    <Zap size={10} fill="white" />
                </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <h4 className="font-bold text-white truncate text-base">
                {tweet.author.name}
              </h4>
              <span className="text-gray-400 text-xs font-mono">@{tweet.author.handle}</span>
              <span className="text-gray-600 text-xs">·</span>
              <span className="text-gray-500 text-xs">
                {new Date(tweet.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
                {tweet.isAiGenerated && (
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/30">
                    AI Gen
                </span>
                )}
                 {tweet.sentiment && (
                <span className="px-2 py-0.5 text-[10px] bg-nebula-500/20 text-nebula-300 rounded-full border border-nebula-500/30 italic truncate max-w-[100px]">
                    {tweet.sentiment}
                </span>
                )}
                {isOwner && (
                    <button onClick={handleDelete} className="text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
          </div>

          <p className="text-gray-200 mt-2 whitespace-pre-wrap leading-relaxed font-light text-[15px]">
            {tweet.content}
          </p>

          {tweet.imageUrl && (
            <div className="mt-3 rounded-xl overflow-hidden border border-white/10 relative group/img">
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity" />
              <img src={tweet.imageUrl} alt="Attachment" className="w-full h-auto object-cover max-h-[500px]" />
            </div>
          )}

          {/* Action Bar */}
          <div className="flex justify-between items-center mt-4 pr-4">
            <ActionButton 
                icon={<MessageCircle size={18} />} 
                label={tweet.replies} 
                color="hover:text-nebula-400" 
                onClick={() => onReply(tweet)}
            />
            <ActionButton 
                icon={<Repeat size={18} />} 
                label={tweet.retweets} 
                color="hover:text-green-400" 
                onClick={handleRetweet}
            />
            <ActionButton 
                icon={<Star size={18} fill={isLiked ? "currentColor" : "none"} />} 
                label={tweet.likes} 
                color={isLiked ? "text-yellow-400" : "hover:text-yellow-400"}
                active={isLiked}
                onClick={handleLike}
            />
            <ActionButton 
                icon={<Zap size={18} className={isDebating ? "animate-pulse text-orange-400" : ""} />} 
                label="Debate" 
                color="hover:text-orange-400"
                onClick={handleDebate}
            />
            <button className="text-gray-500 hover:text-white transition-colors">
                <Share2 size={16} />
            </button>
          </div>

          {/* AI Debate Response Section */}
          {debateResponse && (
            <div className="mt-4 relative overflow-hidden rounded-xl border border-orange-500/30 bg-orange-950/20 p-4">
               <div className="absolute top-0 left-0 w-1 h-full bg-orange-500/50" />
               <div className="flex items-center gap-2 text-orange-400 mb-2">
                 <Zap size={14} />
                 <span className="font-bold uppercase text-xs tracking-widest">System Counter-Argument</span>
               </div>
               <p className="text-gray-300 italic text-sm font-mono">"{debateResponse}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ActionButton = ({ icon, label, color, active, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-1.5 text-gray-500 transition-all duration-200 group ${color}`}
    >
        <div className={`p-1.5 rounded-full transition-colors ${active ? 'bg-white/10' : 'group-hover:bg-white/5'}`}>
            {icon}
        </div>
        <span className="text-xs font-medium">{label}</span>
    </button>
);

export default TweetCard;
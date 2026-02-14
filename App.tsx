import React, { useState, useEffect } from 'react';
import StartupAnimation from './components/StartupAnimation';
import TweetCard from './components/TweetCard';
import Composer from './components/Composer';
import Dock from './components/Dock';
import AuthScreen from './components/AuthScreen';
import { Tweet, User, Page, ViewMode, FeedType } from './types';
import { LayoutGrid, List, SlidersHorizontal, MapPin, Bell, RefreshCw, Zap, LogOut } from 'lucide-react';
import { getCurrentUser, getTweets, saveTweet, saveReply, createAccount, logout } from './utils/storage';
import { getForYouFeed, getFollowingFeed } from './utils/algorithm';
import { supabase } from './supabaseClient';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allTweets, setAllTweets] = useState<Tweet[]>([]);
  const [displayTweets, setDisplayTweets] = useState<Tweet[]>([]);
  
  const [page, setPage] = useState<Page>('home');
  const [feedType, setFeedType] = useState<FeedType>('foryou');
  const [showComposer, setShowComposer] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Tweet | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [newTweetsPending, setNewTweetsPending] = useState(0);

  // Load Initial Data
  const fetchData = async () => {
      const storedTweets = await getTweets();
      setAllTweets(storedTweets);
      const user = getCurrentUser();
      if (user) {
          updateFeed(storedTweets, feedType, user);
      }
      return storedTweets;
  };

  useEffect(() => {
    const init = async () => {
      const user = getCurrentUser();
      setCurrentUser(user);
      await fetchData();
    };
    init();
    
    // Subscribe to realtime changes from Supabase!
    // This makes it so if ANYONE posts, you see it instantly.
    const channel = supabase
      .channel('public:tweets')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tweets' }, (payload) => {
        setNewTweetsPending(prev => prev + 1);
        // Optional: Auto-fetch in background
        fetchData();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); }

  }, []);

  const updateFeed = (sourceTweets: Tweet[], type: FeedType, user: User | null) => {
      if (!user) return;
      let sorted: Tweet[] = [];
      if (type === 'foryou') {
          sorted = getForYouFeed(sourceTweets, user);
      } else {
          sorted = getFollowingFeed(sourceTweets, user);
      }
      setDisplayTweets(sorted);
  };

  useEffect(() => {
      updateFeed(allTweets, feedType, currentUser);
  }, [feedType, allTweets, currentUser]);

  const handleRefreshFeed = async () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setNewTweetsPending(0);
      await fetchData();
  };

  const handleStartupComplete = () => {
    setLoading(false);
  };

  const handleLogin = async (name: string, handle: string) => {
      try {
        const user = await createAccount(name, handle);
        setCurrentUser(user);
        await fetchData();
      } catch (e) {
        alert("Login failed. Check console.");
      }
  };

  const handleLogout = () => {
      if(confirm("Disconnect from Nebula?")) {
        logout();
        setCurrentUser(null);
        setPage('home');
      }
  };

  const handleNewTweet = async (content: string, imageUrl?: string, sentiment?: string) => {
    if (!currentUser) return;
    
    // If replying, save as reply
    if (replyingTo) {
        await saveReply(replyingTo.id, content, currentUser.id);
        setReplyingTo(null);
    } else {
        // Else save as new tweet
        const tags = content.match(/#[a-z0-9]+/gi)?.map(t => t.substring(1)) || [];
        const newTweet: Tweet = {
            id: 'temp', 
            content,
            authorId: currentUser.id,
            author: currentUser,
            timestamp: new Date().toISOString(),
            likes: 0,
            retweets: 0,
            replies: 0,
            imageUrl,
            sentiment,
            isAiGenerated: !!imageUrl,
            tags
        };
        await saveTweet(newTweet);
    }
    
    // Refresh feed
    handleRefreshFeed();
  };

  const openReplyModal = (tweet: Tweet) => {
      setReplyingTo(tweet);
      setShowComposer(true);
  };

  const openComposeModal = () => {
      setReplyingTo(null);
      setShowComposer(true);
  };

  if (loading) {
    return <StartupAnimation onComplete={handleStartupComplete} />;
  }

  // Not logged in? Show Auth Screen
  if (!currentUser) {
      return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen font-sans pb-32">
      {/* Top Bar */}
      <header className="fixed top-0 w-full z-40 bg-black/80 backdrop-blur-md border-b border-white/5 transition-all duration-500">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            
            {/* Logo area */}
            <div className="flex items-center gap-3 w-1/3">
                <div onClick={handleRefreshFeed} className="w-8 h-8 cursor-pointer bg-gradient-to-tr from-nebula-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-nebula-500/20 hover:scale-105 transition-transform">
                    <Zap size={16} fill="white" className="text-white" />
                </div>
                <div className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-full bg-white/5 border border-white/5">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-[10px] uppercase font-bold text-gray-400">Live</span>
                </div>
            </div>

            {/* Feed Toggles (Center) */}
            {page === 'home' && (
                <div className="flex items-center justify-center w-1/3">
                    <div className="flex gap-6 relative">
                        <button 
                            onClick={() => setFeedType('foryou')}
                            className={`text-sm font-bold transition-colors ${feedType === 'foryou' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            For You
                            {feedType === 'foryou' && <div className="absolute -bottom-4 left-0 w-1/2 h-1 bg-nebula-500 rounded-full shadow-[0_0_10px_rgba(14,165,233,0.5)]" />}
                        </button>
                        <button 
                             onClick={() => setFeedType('following')}
                             className={`text-sm font-bold transition-colors ${feedType === 'following' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            Following
                        </button>
                    </div>
                </div>
            )}
            
            {/* View & Profile (Right) */}
            <div className="flex items-center justify-end gap-3 w-1/3">
                 <button onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                    {viewMode === 'list' ? <LayoutGrid size={20} /> : <List size={20} />}
                 </button>
                 <img src={currentUser.avatar} alt="Profile" className="w-8 h-8 rounded-full border border-white/20 cursor-pointer" onClick={() => setPage('profile')} />
            </div>
        </div>

        {/* New Posts Pill */}
        {newTweetsPending > 0 && page === 'home' && (
            <div className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 z-50 animate-bounce">
                <button 
                    onClick={handleRefreshFeed}
                    className="flex items-center gap-2 px-4 py-2 bg-nebula-600 hover:bg-nebula-500 text-white text-sm font-bold rounded-full shadow-lg shadow-nebula-500/30 transition-all"
                >
                    <RefreshCw size={14} className="animate-spin-slow" />
                    Show {newTweetsPending} new posts
                </button>
            </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="pt-24 px-4 max-w-7xl mx-auto min-h-screen">
        
        {page === 'home' && (
            <div className={`
                ${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'max-w-xl mx-auto flex flex-col gap-4'}
            `}>
                {displayTweets.length === 0 ? (
                    <div className="text-center text-gray-500 py-20">Initializing Feed...</div>
                ) : (
                    displayTweets.map((tweet, index) => (
                        <div key={tweet.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                             <TweetCard 
                                tweet={tweet} 
                                currentUser={currentUser}
                                onUpdate={fetchData}
                                onReply={openReplyModal}
                            />
                        </div>
                    ))
                )}
            </div>
        )}

        {page === 'explore' && (
            <div className="max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
                    <MapPin className="text-nebula-400" />
                    Discovery Sector
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="glass-panel p-6 rounded-2xl h-64 flex flex-col justify-end relative overflow-hidden group cursor-pointer">
                        <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 to-transparent z-10" />
                        <img src="https://images.unsplash.com/photo-1614728853970-bc2f411b7186?auto=format&fit=crop&q=80&w=800" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105" alt="Trend" />
                        <div className="relative z-20">
                            <span className="text-xs font-mono text-purple-300">#AIRevolution</span>
                            <h3 className="text-xl font-bold">The Rise of Generative Art</h3>
                        </div>
                     </div>
                     <div className="glass-panel p-6 rounded-2xl h-64 flex flex-col justify-end relative overflow-hidden group cursor-pointer">
                        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent z-10" />
                        <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105" alt="Trend" />
                        <div className="relative z-20">
                            <span className="text-xs font-mono text-blue-300">#TechStack</span>
                            <h3 className="text-xl font-bold">Serverless Architectures</h3>
                        </div>
                     </div>
                </div>
            </div>
        )}

        {page === 'profile' && (
             <div className="max-w-2xl mx-auto glass-panel rounded-3xl overflow-hidden">
                <div className="h-48 bg-gradient-to-r from-nebula-900 to-purple-900 relative">
                    <div className="absolute bottom-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
                </div>
                <div className="px-8 pb-8">
                    <div className="relative -mt-16 mb-4 flex justify-between items-end">
                        <img src={currentUser.avatar} className="w-32 h-32 rounded-2xl border-4 border-black object-cover" alt="Profile" />
                        <button onClick={handleLogout} className="mb-2 text-red-400 hover:text-red-300 flex items-center gap-2 text-sm bg-red-900/20 px-3 py-1 rounded-lg border border-red-900/50">
                            <LogOut size={14} /> Disconnect
                        </button>
                    </div>
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold">{currentUser.name}</h2>
                            <p className="text-gray-400 font-mono text-sm">@{currentUser.handle}</p>
                        </div>
                        <button className="px-4 py-2 border border-white/20 rounded-xl hover:bg-white/10 transition-colors">
                            Edit Signal
                        </button>
                    </div>
                    <p className="mt-4 text-gray-200">{currentUser.bio}</p>
                    <div className="flex gap-6 mt-6 text-sm text-gray-400">
                        <span><strong className="text-white">{currentUser.following}</strong> Following</span>
                        <span><strong className="text-white">{currentUser.followers}</strong> Followers</span>
                    </div>

                    <div className="mt-8 border-t border-white/10 pt-6">
                        <h3 className="text-lg font-bold mb-4">Transmission Log</h3>
                        {allTweets.filter(t => t.authorId === currentUser.id).map(tweet => (
                             <TweetCard 
                                key={tweet.id} 
                                tweet={tweet} 
                                currentUser={currentUser}
                                onUpdate={fetchData}
                                onReply={openReplyModal}
                            />
                        ))}
                    </div>
                </div>
             </div>
        )}

        {page === 'notifications' && (
             <div className="max-w-2xl mx-auto">
                 <h2 className="text-2xl font-bold mb-6">Subspace Signals</h2>
                 <div className="glass-panel p-8 rounded-2xl text-center">
                    <div className="inline-block p-4 rounded-full bg-white/5 mb-4">
                        <Bell size={32} className="text-nebula-400" />
                    </div>
                    <h3 className="text-xl font-bold">All Quiet</h3>
                    <p className="text-gray-400 mt-2">No new signals detected in your sector.</p>
                 </div>
             </div>
        )}

      </main>

      {/* Floating Dock */}
      <Dock 
        currentPage={page} 
        onNavigate={setPage} 
        onCompose={openComposeModal} 
      />

      {/* Composer Modal */}
      {showComposer && (
        <Composer 
            currentUser={currentUser} 
            onTweet={handleNewTweet} 
            onClose={() => setShowComposer(false)}
            replyingTo={replyingTo}
        />
      )}
    </div>
  );
};

export default App;
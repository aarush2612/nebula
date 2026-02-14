import React from 'react';
import { Home, Search, Bell, User, Plus, Compass } from 'lucide-react';
import { Page } from '../types';

interface DockProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onCompose: () => void;
}

const Dock: React.FC<DockProps> = ({ currentPage, onNavigate, onCompose }) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-2 p-2 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 shadow-2xl shadow-nebula-900/40">
        <DockItem 
          icon={<Home size={24} />} 
          label="Home" 
          active={currentPage === 'home'} 
          onClick={() => onNavigate('home')} 
        />
        <DockItem 
          icon={<Compass size={24} />} 
          label="Explore" 
          active={currentPage === 'explore'} 
          onClick={() => onNavigate('explore')} 
        />
        
        {/* Main Action Button */}
        <button 
          onClick={onCompose}
          className="mx-2 p-3 bg-gradient-to-tr from-nebula-500 to-purple-600 rounded-xl text-white shadow-lg shadow-nebula-500/50 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={24} strokeWidth={3} />
        </button>

        <DockItem 
          icon={<Bell size={24} />} 
          label="Alerts" 
          active={currentPage === 'notifications'} 
          onClick={() => onNavigate('notifications')} 
        />
        <DockItem 
          icon={<User size={24} />} 
          label="Profile" 
          active={currentPage === 'profile'} 
          onClick={() => onNavigate('profile')} 
        />
      </div>
    </div>
  );
};

const DockItem = ({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`relative group p-3 rounded-xl transition-all duration-300 ${active ? 'bg-white/10 text-nebula-300' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
  >
    <div className={`transform transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
      {icon}
    </div>
    {/* Tooltip */}
    <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/80 backdrop-blur-md text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10">
      {label}
    </span>
    {/* Active Dot */}
    {active && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-nebula-400 rounded-full" />}
  </button>
);

export default Dock;
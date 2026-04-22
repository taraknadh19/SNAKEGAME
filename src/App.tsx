import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex items-center justify-center p-4 lg:p-6 overflow-y-auto lg:overflow-hidden select-none">
      <div className="w-full max-w-[1024px] h-auto lg:h-[768px] flex flex-col lg:grid lg:grid-cols-12 lg:grid-rows-6 gap-4">
        
        {/* Left Column (Brand, Music, Playlist) */}
        <div className="lg:col-span-3 lg:row-span-6 flex flex-col lg:grid lg:grid-rows-6 gap-4">
          
          {/* Header / Branding Cell */}
          <div className="lg:row-span-1 bg-[#111] border border-cyan-500/30 rounded-2xl p-5 flex items-center gap-4 shadow-[0_0_20px_rgba(6,182,212,0.1)] shrink-0 min-h-[90px]">
            <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_#06b6d4] shrink-0">
              <div className="w-2 h-2 bg-black rounded-full"></div>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-cyan-400 leading-none">NEON SYNTH</h1>
              <p className="text-[10px] uppercase tracking-widest text-cyan-500/60 font-bold mt-1">System Version 4.2.0</p>
            </div>
          </div>
          
          {/* Music Player & Playlist */}
          <MusicPlayer />
          
        </div>

        {/* Right Column (Snake Game & Controls) */}
        <div className="lg:col-span-9 lg:row-span-6 flex flex-col lg:grid lg:grid-rows-6 gap-4 h-[600px] lg:h-auto">
           <SnakeGame />
        </div>

      </div>
    </div>
  );
}

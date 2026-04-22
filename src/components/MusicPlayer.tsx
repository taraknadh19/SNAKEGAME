import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music, Disc3 } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Neon Pulse (Dummy Track 1)', artist: 'AI Generated', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Cyber Drift (Dummy Track 2)', artist: 'AI Generated', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Digital Mirage (Dummy Track 3)', artist: 'AI Generated', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

const formatTime = (time: number) => {
  if (isNaN(time)) return "00:00";
  const m = Math.floor(time / 60);
  const s = Math.floor(time % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentTrack.url);
      audioRef.current.volume = volume;
      
      audioRef.current.addEventListener('timeupdate', updateProgress);
      audioRef.current.addEventListener('ended', handleNext);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('timeupdate', updateProgress);
        audioRef.current.removeEventListener('ended', handleNext);
        audioRef.current = null;
      }
    };
  }, []);

  // Handle track changes
  useEffect(() => {
    if (audioRef.current) {
      const wasPlaying = !audioRef.current.paused;
      audioRef.current.src = currentTrack.url;
      audioRef.current.load();
      if (isPlaying || wasPlaying) {
         audioRef.current.play().catch(e => console.error("Playback failed", e));
         setIsPlaying(true);
      }
    }
  }, [currentTrackIndex]);

  // Handle play/pause
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const updateProgress = () => {
    if (audioRef.current) {
      const { currentTime, duration } = audioRef.current;
      if (duration) {
        setProgress((currentTime / duration) * 100);
      }
    }
  };

  const togglePlay = () => setIsPlaying(prev => !prev);
  
  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };
  
  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && audioRef.current.duration) {
      const bar = e.currentTarget;
      const rect = bar.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = clickX / rect.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <>
      <div className="lg:row-span-4 bg-black border-[3px] border-[#FF00FF] p-6 flex flex-col justify-between h-full tear w-full">
        <div>
          <div className="aspect-square w-full bg-[#00FFFF] border border-black mb-6 relative group flex items-center justify-center overflow-hidden">
            <div className={`w-[90%] h-[90%] border-[4px] border-black flex items-center justify-center relative bg-black ${isPlaying ? 'tear' : ''}`}>
               {isPlaying ? (
                 <div className="text-[64px] text-[#FF00FF] glitch animate-pulse" data-text="PLAY">PLAY</div>
               ) : (
                 <div className="text-[64px] text-white">IDLE</div>
               )}
            </div>
            
            <div className="absolute top-0 left-0 bg-[#FF00FF] text-black px-2 py-1 text-xs font-bold font-sans">
              [{isPlaying ? 'ACTIVE' : 'STANDBY'}]
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-[#00FFFF] mb-1 truncate">{currentTrack.title}</h2>
          <p className="text-sm text-[#FF00FF] mb-6 truncate">&gt; {currentTrack.artist} _SEQ_0{currentTrackIndex + 1}</p>

          <div className="space-y-4">
            <div 
              className="w-full bg-[#000] border-[2px] border-[#00FFFF] h-4 relative cursor-pointer"
              onClick={handleProgressBarClick}
            >
              <div 
                className="absolute left-0 top-0 bottom-0 bg-[#FF00FF] transition-all duration-100 ease-linear pointer-events-none tear"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex items-center text-sm text-white px-1">
              <span className="w-12">
                {(audioRef.current?.duration ? formatTime((progress / 100) * audioRef.current.duration) : "00:00")}
              </span>
              
              <div className="flex-1 flex items-center justify-center gap-2 group mx-4">
                <button onClick={() => setIsMuted(!isMuted)} className="hover:text-[#FF00FF] transition-colors border border-[#00FFFF] p-1 bg-black text-[#00FFFF]">
                  {isMuted ? 'MUTE' : 'VOL'}
                </button>
                <input 
                  type="range" min="0" max="1" step="0.01" 
                  value={isMuted ? 0 : volume} 
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    setIsMuted(false);
                  }}
                  className="w-full accent-[#FF00FF] h-2 bg-[#00FFFF] appearance-none cursor-pointer"
                />
              </div>

              <span className="w-12 text-right text-[#00FFFF]">
                 {(audioRef.current?.duration ? formatTime(audioRef.current.duration) : "00:00")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 bg-[#00FFFF] p-2 border-[2px] border-[#FF00FF]">
          <button onClick={handlePrev} className="w-10 h-10 bg-black text-[#FF00FF] border border-[#FF00FF] hover:bg-[#FF00FF] hover:text-black flex items-center justify-center font-bold">
             &lt;&lt;
          </button>
          <button 
            onClick={togglePlay}
            className="flex-1 max-w-[140px] h-10 bg-black text-white hover:bg-white hover:text-black border border-[#FF00FF] flex items-center justify-center tracking-widest font-bold tear"
          >
             {isPlaying ? '|| PAUSE' : '> PLAY'}
          </button>
          <button onClick={handleNext} className="w-10 h-10 bg-black text-[#FF00FF] border border-[#FF00FF] hover:bg-[#FF00FF] hover:text-black flex items-center justify-center font-bold">
             &gt;&gt;
          </button>
        </div>
      </div>

      <div className="lg:row-span-1 bg-black border-[3px] border-[#00FFFF] p-2 flex flex-col justify-center gap-1 overflow-hidden h-full w-full">
        {TRACKS.slice(0, 3).map((track, idx) => (
          <div 
            key={track.id} 
            className={`flex justify-between items-center px-4 py-1 cursor-pointer transition-colors ${
              currentTrackIndex === idx ? 'bg-[#FF00FF] text-black border-[2px] border-black tear' : 'text-[#00FFFF] hover:bg-[#00FFFF]/20 border-[2px] border-transparent'
            }`}
            onClick={() => setCurrentTrackIndex(idx)}
          >
            <span className={`text-sm truncate`}>
              [{idx + 1}] {track.title.split('(')[0].trim().toUpperCase()}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { PlayIcon, PauseIcon, ForwardIcon, BackwardIcon, ArrowPathIcon } from '@heroicons/react/24/solid';

function AudioPlayer() {
  const {
    currentSong,
    queue,
    currentIndex,
    isPlaying,
    hasNext,
    hasPrevious,
    playNext,
    playPrevious,
    togglePlay,
    setIsPlaying,
  } = useAudioPlayer();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isRepeat, setIsRepeat] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((e) => {
          console.error('Playback failed:', e);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentSong, setIsPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setProgress(newTime);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!currentSong) return null;

  return (
    <div className="fixed bottom-6 right-8 w-80 bg-gray-900/95 backdrop-blur-2xl border border-gray-700/50 rounded-3xl p-5 z-50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col gap-4 transition-all transform duration-300 hover:border-gray-600/50">
      <audio
        ref={audioRef}
        src={currentSong.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
          if (!isRepeat) {
            if (hasNext) {
              playNext();
            } else {
              setIsPlaying(false);
            }
          }
        }}
        onLoadedMetadata={handleTimeUpdate}
        loop={isRepeat}
      />

      {/* Song Info */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-800 shadow-lg border border-gray-700/50 flex-shrink-0">
          {currentSong.image ? (
            <img src={currentSong.image} alt={currentSong.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-500 text-2xl">
              🎵
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-white font-bold text-base truncate">{currentSong.name}</h4>
          <p className="text-gray-400 text-sm truncate">{currentSong.artists}</p>
          {queue.length > 1 && currentIndex >= 0 && (
            <p className="text-xs text-indigo-400 mt-0.5">
              Track {currentIndex + 1} / {queue.length}
            </p>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full flex items-center gap-3 text-xs text-gray-400">
        <span>{formatTime(progress)}</span>
        <input
          type="range"
          min="0"
          max={duration || 100}
          value={progress}
          onChange={handleSeek}
          className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer hover:bg-indigo-500 accent-indigo-500 transition-colors"
        />
        <span>{formatTime(duration)}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-1">
        <button
          type="button"
          onClick={() => setIsRepeat(!isRepeat)}
          className={`transition-colors p-2 rounded-full hover:bg-gray-800 ${isRepeat ? 'text-indigo-400' : 'text-gray-500 hover:text-white'}`}
          title="Repeat"
        >
          <ArrowPathIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={playPrevious}
            disabled={!hasPrevious}
            className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous song"
          >
            <BackwardIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="w-14 h-14 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform shadow-lg shadow-white/10"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <PauseIcon className="w-7 h-7" />
            ) : (
              <PlayIcon className="w-7 h-7 ml-1" />
            )}
          </button>
          <button
            type="button"
            onClick={playNext}
            disabled={!hasNext}
            className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Next song"
          >
            <ForwardIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="w-9 h-9" />
      </div>
    </div>
  );
}

export default AudioPlayer;

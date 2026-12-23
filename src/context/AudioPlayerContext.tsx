import React, { createContext, useContext, useState, useCallback } from 'react';

export interface AudioSong {
  id: string;
  name: string;
  artists: string;
  image: string;
  audioUrl: string;
}

interface AudioPlayerContextType {
  currentSong: AudioSong | null;
  queue: AudioSong[];
  currentIndex: number;
  isPlaying: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  playSong: (song: AudioSong, newQueue?: AudioSong[]) => void;
  playPlaylist: (songs: AudioSong[], startIndex?: number) => void;
  playNext: () => void;
  playPrevious: () => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);

export const AudioPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<AudioSong[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentSong, setCurrentSong] = useState<AudioSong | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playSong = useCallback((song: AudioSong, newQueue?: AudioSong[]) => {
    if (newQueue && newQueue.length > 0) {
      const idx = newQueue.findIndex((item) => item.id === song.id);
      setQueue(newQueue);
      setCurrentIndex(idx >= 0 ? idx : 0);
      setCurrentSong(idx >= 0 ? newQueue[idx] : song);
      setIsPlaying(true);
      return;
    }

    if (currentSong?.id === song.id) {
      setIsPlaying(true);
      return;
    }

    setQueue([song]);
    setCurrentIndex(0);
    setCurrentSong(song);
    setIsPlaying(true);
  }, [currentSong?.id]);

  const playPlaylist = useCallback((songs: AudioSong[], startIndex = 0) => {
    if (songs.length === 0) return;
    const safeIndex = Math.max(0, Math.min(startIndex, songs.length - 1));
    setQueue(songs);
    setCurrentIndex(safeIndex);
    setCurrentSong(songs[safeIndex]);
    setIsPlaying(true);
  }, []);

  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < queue.length - 1;

  const playNext = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < queue.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setCurrentSong(queue[nextIndex]);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [currentIndex, queue]);

  const playPrevious = useCallback(() => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      setCurrentSong(queue[prevIndex]);
      setIsPlaying(true);
    }
  }, [currentIndex, queue]);

  const togglePlay = useCallback(() => {
    if (currentSong) {
      setIsPlaying((prev) => !prev);
    }
  }, [currentSong]);

  return (
    <AudioPlayerContext.Provider
      value={{
        currentSong,
        queue,
        currentIndex,
        isPlaying,
        hasNext,
        hasPrevious,
        playSong,
        playPlaylist,
        playNext,
        playPrevious,
        togglePlay,
        setIsPlaying,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (context === undefined) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
};

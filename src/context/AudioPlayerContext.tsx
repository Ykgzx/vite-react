import React, { createContext, useContext, useState } from 'react';

export interface AudioSong {
  id: string;
  name: string;
  artists: string;
  image: string;
  audioUrl: string;
}

interface AudioPlayerContextType {
  currentSong: AudioSong | null;
  isPlaying: boolean;
  playSong: (song: AudioSong) => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);

export const AudioPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentSong, setCurrentSong] = useState<AudioSong | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playSong = (song: AudioSong) => {
    // If it's the same song, just make sure it's playing
    if (currentSong?.id === song.id) {
      setIsPlaying(true);
      return;
    }
    setCurrentSong(song);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (currentSong) {
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <AudioPlayerContext.Provider value={{ currentSong, isPlaying, playSong, togglePlay, setIsPlaying }}>
      {children}
    </AudioPlayerContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (context === undefined) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
};

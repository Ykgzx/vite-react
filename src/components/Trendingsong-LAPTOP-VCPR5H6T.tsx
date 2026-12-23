import { useState, useEffect } from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useAudioPlayer } from '../context/AudioPlayerContext';

interface Song {
  id: string;
  name: string;
  artists: string;
  image: string;
  audioUrl: string;
  liked: boolean;
}

function TrendingSong() {
  const [songs, setSongs] = useState<Song[]>([]);
  const { playSong } = useAudioPlayer();

  useEffect(() => {
    fetch('http://localhost:8787/api/songs')
      .then((res) => res.json())
      .then((data) => {
        const formattedData = data.map((song: any) => ({
          ...song,
          id: String(song.id),
          liked: false,
        }));
        setSongs(formattedData);
      })
      .catch((error) => console.error('Error fetching songs:', error));
  }, []);

  const toggleLike = (songId: string) => {
    setSongs(prevSongs =>
      prevSongs.map(song =>
        song.id === songId
          ? {
              ...song,
              liked: !song.liked,
            }
          : song
      )
    );
  };

  return (
    <div className="pt-10 pb-12">
      <h2 className="text-2xl font-bold mb-6 text-white">Trending Songs</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
        {songs.map((song) => (
          <div
            key={song.id}
            onClick={() => playSong(song)}
            className="group relative bg-gray-800/80 backdrop-blur-sm rounded-xl overflow-hidden 
                       border border-gray-700/50 hover:border-indigo-500/50 
                       transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10 cursor-pointer"
          >
            <button
              onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
              className="absolute top-2 right-2 z-20 p-2 rounded-full 
                         bg-black/40 hover:bg-black/60 transition-colors
                         backdrop-blur-sm"
              aria-label={song.liked ? "Unlike" : "Like"}
            >
              {song.liked ? (
                <HeartSolid className="w-6 h-6 text-red-500" />
              ) : (
                <HeartIcon className="w-6 h-6 text-gray-300 hover:text-white transition-colors" />
              )}
            </button>
            <div className="aspect-square overflow-hidden">
              <img
                src={song.image}
                alt={song.name}
                className="w-full h-full object-cover transition-transform duration-500 
                           group-hover:scale-110"
              />
            </div>

            <div className="p-4">
              <h3 className="font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
                {song.name}
              </h3>
              <p className="text-sm text-gray-400 mt-1 truncate">
                {song.artists}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TrendingSong;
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

const API_BASE_URL = 'http://localhost:8787';

function TrendingSong() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { playSong } = useAudioPlayer();

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/songs`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Unexpected songs response format');
        }
        const formattedData: Song[] = data.map((song: Record<string, unknown>) => ({
          id: String(song.id),
          name: String(song.name || song.title || 'Untitled'),
          artists: String(song.artists || song.artistName || 'Unknown Artist'),
          image: String(song.image || song.coverImageUrl || ''),
          audioUrl: String(song.audioUrl || ''),
          liked: false,
        }));
        setSongs(formattedData);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Error fetching songs:', err);
          setError('ไม่สามารถโหลดรายการเพลงจากฐานข้อมูลได้');
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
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

      {isLoading ? (
        <p className="text-gray-400">Loading songs...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : songs.length === 0 ? (
        <p className="text-gray-400">No songs found in database.</p>
      ) : (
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
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLike(song.id);
                }}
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
              <div className="aspect-square overflow-hidden bg-gray-800">
                {song.image ? (
                  <img
                    src={song.image}
                    alt={song.name}
                    className="w-full h-full object-cover transition-transform duration-500 
                               group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-4xl">
                    🎵
                  </div>
                )}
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
      )}
    </div>
  );
}

export default TrendingSong;
import { useState, useEffect } from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';

interface Artist {
  id: string;
  name: string;
  artists: string;
  image: string;
  liked: boolean;
}

const API_BASE_URL = 'http://localhost:8787';

function Popularartists() {
  const [artistsList, setArtistsList] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/artists`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Unexpected artists response format');
        }
        const formattedData: Artist[] = data.map((artist: Record<string, unknown>) => ({
          id: String(artist.id),
          name: String(artist.name || 'Unknown Artist'),
          artists: String(artist.bio || 'Artist'),
          image: String(artist.imageUrl || artist.image || ''),
          liked: false,
        }));
        setArtistsList(formattedData);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Error fetching artists:', err);
          setError('ไม่สามารถโหลดข้อมูลศิลปินจากฐานข้อมูลได้');
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const toggleLike = (artistId: string) => {
    setArtistsList(prev =>
      prev.map(artist =>
        artist.id === artistId
          ? {
              ...artist,
              liked: !artist.liked,
            }
          : artist
      )
    );
  };

  return (
    <div className="pt-10 pb-12">
      <h2 className="text-2xl font-bold mb-6 text-white">Popular Artists</h2>

      {isLoading ? (
        <p className="text-gray-400">Loading artists...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : artistsList.length === 0 ? (
        <p className="text-gray-400">No artists found in database.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {artistsList.map((artist) => (
            <div
              key={artist.id}
              className="group relative bg-gray-800/80 backdrop-blur-sm rounded-xl overflow-hidden 
                         border border-gray-700/50 hover:border-indigo-500/50 
                         transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10
                         cursor-pointer"
            >
              <button
                onClick={() => toggleLike(artist.id)}
                className="absolute top-2 right-2 z-20 p-2 rounded-full 
                           bg-black/40 hover:bg-black/60 transition-colors
                           backdrop-blur-sm"
                aria-label={artist.liked ? "Unlike" : "Like"}
              >
                {artist.liked ? (
                  <HeartSolid className="w-6 h-6 text-red-500" />
                ) : (
                  <HeartIcon className="w-6 h-6 text-gray-300 hover:text-white transition-colors" />
                )}
              </button>
              <div className="aspect-square overflow-hidden bg-gray-800">
                {artist.image ? (
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-full h-full object-cover transition-transform duration-500 
                               group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-4xl">
                    🎤
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
                  {artist.name}
                </h3>
                <p className="text-sm text-gray-400 mt-1 truncate">
                  {artist.artists}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Popularartists;
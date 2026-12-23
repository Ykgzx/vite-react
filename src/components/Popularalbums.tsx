import { useState, useEffect } from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';

interface Album {
  id: string;
  name: string;
  albums: string;
  image: string;
  liked: boolean;
}

const API_BASE_URL = 'http://localhost:8787';

function Popularalbums() {
  const [albumsList, setAlbumsList] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/albums`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Unexpected albums response format');
        }
        const formattedData: Album[] = data.map((album: Record<string, unknown>) => ({
          id: String(album.id),
          name: String(album.name || album.title || 'Untitled Album'),
          albums: String(album.artistName || 'Unknown Artist'),
          image: String(album.image || album.coverImageUrl || ''),
          liked: false,
        }));
        setAlbumsList(formattedData);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Error fetching albums:', err);
          setError('ไม่สามารถโหลดข้อมูลอัลบั้มจากฐานข้อมูลได้');
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const toggleLike = (albumId: string) => {
    setAlbumsList(prev =>
      prev.map(album =>
        album.id === albumId
          ? {
              ...album,
              liked: !album.liked,
            }
          : album
      )
    );
  };

  return (
    <div className="pt-10 pb-12">
      <h2 className="text-2xl font-bold mb-6 text-white">Popular Albums</h2>

      {isLoading ? (
        <p className="text-gray-400">Loading albums...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : albumsList.length === 0 ? (
        <p className="text-gray-400">No albums found in database.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {albumsList.map((album) => (
            <div
              key={album.id}
              className="group relative bg-gray-800/80 backdrop-blur-sm rounded-xl overflow-hidden 
                         border border-gray-700/50 hover:border-indigo-500/50 
                         transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10"
            >
              <button
                onClick={() => toggleLike(album.id)}
                className="absolute top-2 right-2 z-20 p-2 rounded-full 
                           bg-black/40 hover:bg-black/60 transition-colors
                           backdrop-blur-sm"
                aria-label={album.liked ? "Unlike" : "Like"}
              >
                {album.liked ? (
                  <HeartSolid className="w-6 h-6 text-red-500" />
                ) : (
                  <HeartIcon className="w-6 h-6 text-gray-300 hover:text-white transition-colors" />
                )}
              </button>
              <div className="aspect-square overflow-hidden bg-gray-800">
                {album.image ? (
                  <img
                    src={album.image}
                    alt={album.name}
                    className="w-full h-full object-cover transition-transform duration-500 
                               group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-4xl">
                    💿
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
                  {album.name}
                </h3>
                <p className="text-sm text-gray-400 mt-1 truncate">
                  {album.albums}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Popularalbums;
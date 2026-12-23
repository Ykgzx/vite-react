import { useState, useEffect, useCallback } from 'react';
import {
  EllipsisHorizontalIcon,
  PlusIcon,
  AdjustmentsHorizontalIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { Link, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverImageUrl: string;
}

const API_BASE_URL = 'http://localhost:8787';
const PRESET_COVERS = ['/btf.png', '/jjkgs.jpg', '/mha.jpg', '/lupi.jpg', '/cutie.jpg'];

function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState(PRESET_COVERS[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchPlaylists = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/playlists`, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!Array.isArray(data)) {
        throw new Error('Unexpected playlists response format');
      }
      const formatted: Playlist[] = data.map((item: Record<string, unknown>) => ({
        id: String(item.id),
        name: String(item.name || 'Untitled Collection'),
        description: item.description ? String(item.description) : undefined,
        coverImageUrl: String(item.coverImageUrl || '/btf.png'),
      }));
      setPlaylists(formatted);
      setFetchError(null);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Error fetching playlists:', err);
        setFetchError('ไม่สามารถโหลดรายการ Collection ได้');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPlaylists(controller.signal);

    const handleUpdated = () => {
      fetchPlaylists();
    };
    window.addEventListener('playlists-updated', handleUpdated);

    return () => {
      controller.abort();
      window.removeEventListener('playlists-updated', handleUpdated);
    };
  }, [fetchPlaylists]);

  const openModal = () => {
    setName('');
    setDescription('');
    setCoverImageUrl(PRESET_COVERS[0]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isCreating) return;
    setIsModalOpen(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('กรุณากรอกชื่อ Collection');
      return;
    }

    setIsCreating(true);
    setFormError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/playlists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id ?? 1,
          name: trimmedName,
          description: description.trim() || 'A new collection',
          coverImageUrl: coverImageUrl.trim() || '/btf.png',
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.error || 'Failed to create collection');
      }

      setIsModalOpen(false);
      await fetchPlaylists();

      Swal.fire({
        icon: 'success',
        title: 'Created!',
        text: `สร้าง "${trimmedName}" เรียบร้อยแล้ว`,
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error('Error creating playlist:', err);
      setFormError('สร้าง Collection ไม่สำเร็จ กรุณาตรวจสอบเซิร์ฟเวอร์');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <div className="fixed w-72 h-full bg-gray-900 border-r border-gray-800 shadow-xl flex flex-col pt-24 items-center py-4 z-20">
        <div className="flex justify-between items-center w-full px-6 mb-8">
          <h1 className="text-white text-lg font-bold">Your Collection</h1>
          <button
            type="button"
            onClick={openModal}
            className="text-white text-sm font-medium border border-gray-700 hover:bg-gray-800 transition-colors rounded-full px-3 py-1.5 flex justify-center items-center cursor-pointer gap-1 shadow-sm"
          >
            <PlusIcon className="w-4 h-4" /> Create
          </button>
        </div>

        <div className="flex flex-col gap-3 w-full px-4 overflow-y-auto pb-24">
          {isLoading ? (
            <div className="text-gray-400 text-center mt-10 text-sm">
              Loading collections...
            </div>
          ) : fetchError ? (
            <div className="text-red-400 text-center mt-10 text-sm p-4 border border-red-500/30 bg-red-500/10 rounded-xl">
              {fetchError}
            </div>
          ) : playlists.length === 0 ? (
            <div className="text-gray-500 text-center mt-10 text-sm p-6 border border-dashed border-gray-700 rounded-xl">
              No collections yet.<br />
              Click &quot;<span className="text-gray-300 font-medium">+ Create</span>&quot; to add one!
            </div>
          ) : (
            playlists.map((playlist) => {
              const isActive = location.pathname === `/collection/${playlist.id}`;
              return (
                <div
                  key={playlist.id}
                  className={`text-white flex items-center justify-between border rounded-xl transition-all duration-200 p-2.5 group shadow-sm ${
                    isActive
                      ? 'border-indigo-500/70 bg-indigo-500/15'
                      : 'border-gray-800 bg-gray-800/40 hover:bg-gray-700/60 hover:border-gray-600'
                  }`}
                >
                  <Link
                    to={`/collection/${playlist.id}`}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <div className="w-12 h-12 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 border border-gray-700">
                      {playlist.coverImageUrl ? (
                        <img
                          src={playlist.coverImageUrl}
                          alt={playlist.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                          Img
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h1 className="font-medium text-[15px] truncate max-w-[130px] text-gray-200 group-hover:text-white transition-colors">
                        {playlist.name}
                      </h1>
                      {playlist.description && (
                        <p className="text-xs text-gray-400 truncate max-w-[130px]">
                          {playlist.description}
                        </p>
                      )}
                    </div>
                  </Link>
                  <Link
                    to={`/collection/${playlist.id}?edit=1`}
                    className="p-1.5 hover:bg-gray-600 rounded-full transition-colors opacity-70 group-hover:opacity-100 flex-shrink-0"
                    aria-label="Edit collection"
                    title="Edit collection"
                  >
                    <EllipsisHorizontalIcon className="h-5 w-5 text-gray-300 hover:text-white" />
                  </Link>
                </div>
              );
            })
          )}
        </div>

        <div className="w-full px-6 mt-auto pb-6">
          <Link
            to="/Admin"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors border-t border-gray-800 pt-6"
          >
            <AdjustmentsHorizontalIcon className="w-5 h-5" />
            <span className="font-medium text-sm">Admin Dashboard</span>
          </Link>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl p-6 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold">Create Collection</h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                aria-label="Close modal"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Collection Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chill Vibes"
                  autoFocus
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Favorite late night tracks"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Cover Image
                </label>
                <div className="flex items-center gap-3 mb-2">
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCoverImageUrl(preset)}
                      className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                        coverImageUrl === preset
                          ? 'border-indigo-500 scale-105'
                          : 'border-gray-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={preset} alt="Cover preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="/btf.png or https://..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isCreating}
                  className="px-4 py-2 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition-colors text-sm font-semibold"
                >
                  {isCreating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;

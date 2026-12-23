import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  PlayIcon,
  PauseIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  CheckIcon,
  XMarkIcon,
  MusicalNoteIcon,
} from '@heroicons/react/24/solid';
import Swal from 'sweetalert2';
import { useAudioPlayer, type AudioSong } from '../context/AudioPlayerContext';

const API_BASE_URL = 'http://localhost:8787';
const PRESET_COVERS = ['/btf.png', '/jjkgs.jpg', '/mha.jpg', '/lupi.jpg', '/cutie.jpg'];

interface CollectionDetail {
  id: string;
  name: string;
  description: string;
  coverImageUrl: string;
}

function normalizeSong(raw: Record<string, unknown>): AudioSong {
  return {
    id: String(raw.id ?? raw.songId ?? ''),
    name: String(raw.name || raw.title || 'Untitled'),
    artists: String(raw.artists || raw.artistName || 'Unknown Artist'),
    image: String(raw.image || raw.coverImageUrl || ''),
    audioUrl: String(raw.audioUrl || ''),
  };
}

function toIdPayload(id: string): number | string {
  const numeric = Number(id);
  return Number.isInteger(numeric) && id.trim() !== '' ? numeric : id;
}

function Collection() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentSong, isPlaying, playPlaylist, togglePlay } = useAudioPlayer();

  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [collectionSongs, setCollectionSongs] = useState<AudioSong[]>([]);
  const [allSongs, setAllSongs] = useState<AudioSong[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(searchParams.get('edit') === '1');
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCoverUrl, setEditCoverUrl] = useState('/btf.png');
  const [isSaving, setIsSaving] = useState(false);
  const [busySongId, setBusySongId] = useState<string | null>(null);
  const [songSearch, setSongSearch] = useState('');

  useEffect(() => {
    setIsEditing(searchParams.get('edit') === '1');
  }, [searchParams]);

  const loadCollection = useCallback(async (signal?: AbortSignal) => {
    if (!id) return;
    setIsLoading(true);
    setError(null);

    try {
      let detail: CollectionDetail | null = null;
      let songs: AudioSong[] = [];

      const res = await fetch(`${API_BASE_URL}/api/playlists/${id}`, { signal });
      if (res.ok) {
        const data = await res.json();
        const rawPlaylist = data?.playlist ?? data;
        if (rawPlaylist && typeof rawPlaylist === 'object') {
          const playlistObj = rawPlaylist as Record<string, unknown>;
          detail = {
            id: String(playlistObj.id ?? id),
            name: String(playlistObj.name || 'Untitled Collection'),
            description: String(playlistObj.description || ''),
            coverImageUrl: String(playlistObj.coverImageUrl || '/btf.png'),
          };
        }

        if (Array.isArray(data?.songs)) {
          songs = data.songs.map((item: Record<string, unknown>) => normalizeSong(item));
        } else {
          const songsRes = await fetch(`${API_BASE_URL}/api/playlists/${id}/songs`, { signal });
          if (songsRes.ok) {
            const songsData = await songsRes.json();
            if (Array.isArray(songsData)) {
              songs = songsData.map((item: Record<string, unknown>) => normalizeSong(item));
            }
          }
        }
      } else {
        // Fallback to list endpoint if GET /api/playlists/:id is unavailable
        const listRes = await fetch(`${API_BASE_URL}/api/playlists`, { signal });
        if (!listRes.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const listData = await listRes.json();
        if (Array.isArray(listData)) {
          const matched = listData.find((item: Record<string, unknown>) => String(item.id) === id);
          if (matched) {
            detail = {
              id: String(matched.id),
              name: String(matched.name || 'Untitled Collection'),
              description: String(matched.description || ''),
              coverImageUrl: String(matched.coverImageUrl || '/btf.png'),
            };
          }
        }
      }

      if (!detail) {
        throw new Error('Collection not found');
      }

      setCollection(detail);
      setCollectionSongs(songs);
      setEditName(detail.name);
      setEditDescription(detail.description);
      setEditCoverUrl(detail.coverImageUrl || '/btf.png');
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Error loading collection:', err);
        setError('ไม่สามารถโหลดข้อมูล Collection จากฐานข้อมูลได้');
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const loadAllSongs = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/songs`, { signal });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setAllSongs(data.map((item: Record<string, unknown>) => normalizeSong(item)));
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Error loading all songs:', err);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCollection(controller.signal);
    loadAllSongs(controller.signal);
    return () => controller.abort();
  }, [loadCollection, loadAllSongs]);

  const toggleEditMode = (nextState: boolean) => {
    setIsEditing(nextState);
    if (nextState) {
      setSearchParams({ edit: '1' });
    } else {
      setSearchParams({});
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    const trimmedName = editName.trim();
    if (!trimmedName) {
      Swal.fire({
        icon: 'warning',
        title: 'กรุณากรอกชื่อ Collection',
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1',
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/playlists/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          description: editDescription.trim(),
          coverImageUrl: editCoverUrl.trim() || '/btf.png',
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setCollection((prev) =>
        prev
          ? {
              ...prev,
              name: trimmedName,
              description: editDescription.trim(),
              coverImageUrl: editCoverUrl.trim() || '/btf.png',
            }
          : prev
      );
      window.dispatchEvent(new Event('playlists-updated'));

      Swal.fire({
        icon: 'success',
        title: 'Saved!',
        text: 'อัปเดตข้อมูล Collection แล้ว',
        background: '#1f2937',
        color: '#ffffff',
        timer: 1300,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error('Error updating collection:', err);
      Swal.fire({
        icon: 'error',
        title: 'บันทึกไม่สำเร็จ',
        text: 'ไม่สามารถอัปเดตข้อมูล Collection ได้ (ตรวจสอบ API PUT /api/playlists/:id)',
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCollection = async () => {
    if (!id || !collection) return;
    const confirm = await Swal.fire({
      icon: 'warning',
      title: `ลบ "${collection.name}" ?`,
      text: 'Collection นี้จะถูกลบออกจากฐานข้อมูล',
      showCancelButton: true,
      confirmButtonText: 'ลบ Collection',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#4b5563',
      background: '#1f2937',
      color: '#ffffff',
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/playlists/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      window.dispatchEvent(new Event('playlists-updated'));
      navigate('/');
    } catch (err) {
      console.error('Error deleting collection:', err);
      Swal.fire({
        icon: 'error',
        title: 'ลบไม่สำเร็จ',
        text: 'ไม่สามารถลบ Collection ได้ (ตรวจสอบ API DELETE /api/playlists/:id)',
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1',
      });
    }
  };

  const handleAddSong = async (song: AudioSong) => {
    if (!id) return;
    setBusySongId(song.id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/playlists/${id}/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: toIdPayload(song.id) }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setCollectionSongs((prev) =>
        prev.some((item) => item.id === song.id) ? prev : [...prev, song]
      );
    } catch (err) {
      console.error('Error adding song to collection:', err);
      Swal.fire({
        icon: 'error',
        title: 'เพิ่มเพลงไม่สำเร็จ',
        text: 'ไม่สามารถเพิ่มเพลงเข้า Collection ได้ (ตรวจสอบ API POST /api/playlists/:id/songs)',
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1',
      });
    } finally {
      setBusySongId(null);
    }
  };

  const handleRemoveSong = async (songId: string) => {
    if (!id) return;
    setBusySongId(songId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/playlists/${id}/songs/${songId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setCollectionSongs((prev) => prev.filter((song) => song.id !== songId));
    } catch (err) {
      console.error('Error removing song from collection:', err);
      Swal.fire({
        icon: 'error',
        title: 'ลบเพลงไม่สำเร็จ',
        text: 'ไม่สามารถลบเพลงออกจาก Collection ได้ (ตรวจสอบ API DELETE /api/playlists/:id/songs/:songId)',
        background: '#1f2937',
        color: '#ffffff',
        confirmButtonColor: '#6366f1',
      });
    } finally {
      setBusySongId(null);
    }
  };

  const collectionSongIds = useMemo(
    () => new Set(collectionSongs.map((song) => song.id)),
    [collectionSongs]
  );

  const filteredAllSongs = useMemo(() => {
    const query = songSearch.trim().toLowerCase();
    if (!query) return allSongs;
    return allSongs.filter(
      (song) =>
        song.name.toLowerCase().includes(query) ||
        song.artists.toLowerCase().includes(query)
    );
  }, [allSongs, songSearch]);

  const isCollectionPlaying =
    isPlaying && currentSong !== null && collectionSongIds.has(currentSong.id);

  const handlePlayAll = () => {
    if (collectionSongs.length === 0) return;
    if (isCollectionPlaying) {
      togglePlay();
    } else {
      playPlaylist(collectionSongs, 0);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-300 pt-28 px-8">
        Loading collection...
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="min-h-screen bg-gray-900 text-white pt-28 px-8">
        <div className="max-w-xl bg-red-500/10 border border-red-500/30 text-red-300 rounded-2xl p-6">
          <p className="font-semibold mb-3">{error || 'ไม่พบ Collection นี้'}</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-sm"
          >
            กลับหน้า Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-24 px-8 pb-32">
      <div className="max-w-5xl mx-auto">
        {/* Collection Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end gap-6 bg-gradient-to-br from-gray-800/80 to-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8 shadow-2xl">
          <div className="w-40 h-40 md:w-48 md:h-48 rounded-2xl overflow-hidden bg-gray-800 border border-gray-700 flex-shrink-0 shadow-lg">
            {collection.coverImageUrl ? (
              <img
                src={collection.coverImageUrl}
                alt={collection.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                <MusicalNoteIcon className="w-16 h-16" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">
              Collection
            </span>
            <h1 className="text-3xl md:text-5xl font-bold mt-1 truncate">
              {collection.name}
            </h1>
            <p className="text-gray-400 mt-2 text-sm md:text-base">
              {collection.description || 'ไม่มีคำอธิบาย'}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {collectionSongs.length} {collectionSongs.length === 1 ? 'song' : 'songs'}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <button
                type="button"
                onClick={handlePlayAll}
                disabled={collectionSongs.length === 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-sm transition-colors cursor-pointer"
              >
                {isCollectionPlaying ? (
                  <>
                    <PauseIcon className="w-5 h-5" /> Pause
                  </>
                ) : (
                  <>
                    <PlayIcon className="w-5 h-5" /> Play Collection
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleEditMode(!isEditing)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium transition-colors cursor-pointer ${
                  isEditing
                    ? 'bg-white text-black border-white'
                    : 'border-gray-600 text-gray-200 hover:bg-gray-800'
                }`}
              >
                {isEditing ? (
                  <>
                    <XMarkIcon className="w-4 h-4" /> Done Editing
                  </>
                ) : (
                  <>
                    <PencilSquareIcon className="w-4 h-4" /> Edit Collection
                  </>
                )}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={handleDeleteCollection}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-red-500/40 text-red-400 hover:bg-red-500/15 text-sm font-medium transition-colors cursor-pointer"
                >
                  <TrashIcon className="w-4 h-4" /> Delete Collection
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Edit Details Form */}
        {isEditing && (
          <div className="mt-8 bg-gray-800/50 border border-gray-700/70 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">แก้ไขข้อมูล Collection</h2>
            <form onSubmit={handleSaveDetails} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1.5">
                    Collection Name *
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1.5">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Cover Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setEditCoverUrl(preset)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                        editCoverUrl === preset
                          ? 'border-indigo-500 scale-105'
                          : 'border-gray-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={preset} alt="Preset cover" className="w-full h-full object-cover" />
                    </button>
                  ))}
                  <input
                    type="text"
                    value={editCoverUrl}
                    onChange={(e) => setEditCoverUrl(e.target.value)}
                    placeholder="/btf.png or https://..."
                    className="flex-1 min-w-[220px] bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Songs in Collection */}
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">เพลงใน Collection</h2>

          {collectionSongs.length === 0 ? (
            <div className="border border-dashed border-gray-700 rounded-2xl p-8 text-center text-gray-400">
              ยังไม่มีเพลงใน Collection นี้{' '}
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => toggleEditMode(true)}
                  className="text-indigo-400 hover:underline ml-1"
                >
                  กด Edit Collection เพื่อเพิ่มเพลง
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {collectionSongs.map((song, index) => {
                const isCurrent = currentSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    onClick={() => playPlaylist(collectionSongs, index)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group ${
                      isCurrent
                        ? 'bg-indigo-500/15 border-indigo-500/50'
                        : 'bg-gray-800/40 border-gray-800 hover:bg-gray-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-6 text-center text-sm text-gray-400 font-medium">
                        {isCurrent && isPlaying ? '▶' : index + 1}
                      </span>
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                        {song.image ? (
                          <img
                            src={song.image}
                            alt={song.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-500">
                            🎵
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3
                          className={`font-semibold truncate ${
                            isCurrent ? 'text-indigo-300' : 'text-white'
                          }`}
                        >
                          {song.name}
                        </h3>
                        <p className="text-sm text-gray-400 truncate">{song.artists}</p>
                      </div>
                    </div>

                    {isEditing && (
                      <button
                        type="button"
                        disabled={busySongId === song.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSong(song.id);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-400 text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <TrashIcon className="w-4 h-4" />
                        {busySongId === song.id ? 'Removing...' : 'Remove'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Songs Picker when Editing */}
        {isEditing && (
          <div className="mt-10 bg-gray-800/40 border border-gray-700/70 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold">เพิ่มเพลงเข้า Collection</h2>
              <div className="relative w-full sm:w-72">
                <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={songSearch}
                  onChange={(e) => setSongSearch(e.target.value)}
                  placeholder="ค้นหาชื่อเพลงหรือศิลปิน..."
                  className="w-full bg-gray-900 border border-gray-700 rounded-full pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {filteredAllSongs.length === 0 ? (
              <p className="text-sm text-gray-400">ไม่พบเพลงที่ตรงกับคำค้นหา</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {filteredAllSongs.map((song) => {
                  const alreadyAdded = collectionSongIds.has(song.id);
                  return (
                    <div
                      key={song.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-gray-900/60 border border-gray-800"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                          {song.image ? (
                            <img
                              src={song.image}
                              alt={song.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500">
                              🎵
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-white truncate">
                            {song.name}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{song.artists}</p>
                        </div>
                      </div>

                      {alreadyAdded ? (
                        <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/15 text-green-400 text-xs font-medium">
                          <CheckIcon className="w-4 h-4" /> Added
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busySongId === song.id}
                          onClick={() => handleAddSong(song)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <PlusIcon className="w-4 h-4" />
                          {busySongId === song.id ? 'Adding...' : 'Add'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Collection;

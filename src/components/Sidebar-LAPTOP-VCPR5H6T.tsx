import { useState, useEffect } from 'react';
import { EllipsisHorizontalIcon, PlusIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

interface Playlist {
  id: string;
  name: string;
  coverImageUrl: string;
}

function Sidebar() {
    const [playlists, setPlaylists] = useState<Playlist[]>([]);

    const fetchPlaylists = () => {
        fetch('http://localhost:8787/api/playlists')
            .then(res => res.json())
            .then(data => setPlaylists(data))
            .catch(err => console.error("Error fetching playlists", err));
    };

    useEffect(() => {
        fetchPlaylists();
    }, []);

    const handleCreate = async () => {
        const { value: name } = await Swal.fire({
            title: 'Enter new collection name',
            input: 'text',
            inputPlaceholder: 'e.g. Chill Vibes',
            showCancelButton: true,
            confirmButtonText: 'Create',
            confirmButtonColor: '#6366f1',
            cancelButtonColor: '#4b5563',
            background: '#1f2937',
            color: '#ffffff'
        });

        if (!name) return;

        try {
            const res = await fetch('http://localhost:8787/api/playlists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: 1, // Will auto-create a user on the backend if needed
                    name: name,
                    description: 'A new collection',
                    coverImageUrl: '/btf.png'
                })
            });

            if (res.ok) {
                fetchPlaylists(); // Refresh list
                Swal.fire({
                    icon: 'success',
                    title: 'Created!',
                    text: 'Your new collection has been created.',
                    background: '#1f2937',
                    color: '#ffffff',
                    confirmButtonColor: '#6366f1',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Oops...',
                    text: 'Failed to create collection.',
                    background: '#1f2937',
                    color: '#ffffff',
                    confirmButtonColor: '#6366f1'
                });
            }
        } catch (error) {
            console.error("Error creating playlist", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Something went wrong while connecting to the server.',
                background: '#1f2937',
                color: '#ffffff',
                confirmButtonColor: '#6366f1'
            });
        }
    };

    return (
        <div className="fixed w-72 h-full bg-gray-900 border-r border-gray-800 shadow-xl flex flex-col pt-24 items-center py-4 z-20">
            <div className="flex justify-between items-center w-full px-6 mb-8">
                <h1 className="text-white text-lg font-bold">Your Collection</h1>
                <button onClick={handleCreate} className="text-white text-sm font-medium border border-gray-700 hover:bg-gray-800 transition-colors rounded-full px-3 py-1.5 flex justify-center items-center cursor-pointer gap-1 shadow-sm">
                    <PlusIcon className="w-4 h-4" /> Create
                </button>
            </div>
            
            <div className="flex flex-col gap-3 w-full px-4 overflow-y-auto pb-24">
                {playlists.map(playlist => (
                    <div key={playlist.id} className="text-white flex items-center justify-between border border-gray-800 rounded-xl bg-gray-800/40 hover:bg-gray-700/60 hover:border-gray-600 transition-all duration-200 p-2.5 cursor-pointer group shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 border border-gray-700">
                                {playlist.coverImageUrl ? (
                                    <img src={playlist.coverImageUrl} alt={playlist.name} className="w-full h-full object-cover"/>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">Img</div>
                                )}
                            </div>
                            <h1 className="font-medium text-[15px] truncate max-w-[120px] text-gray-200 group-hover:text-white transition-colors">{playlist.name}</h1>
                        </div>
                        <button className="p-1.5 hover:bg-gray-600 rounded-full transition-colors opacity-0 group-hover:opacity-100">
                            <EllipsisHorizontalIcon className="h-5 w-5 text-gray-400 hover:text-white" />
                        </button>
                    </div>
                ))}
                {playlists.length === 0 && (
                    <div className="text-gray-500 text-center mt-10 text-sm p-6 border border-dashed border-gray-700 rounded-xl">
                        No collections yet.<br/>Click "<span className="text-gray-300 font-medium">+ Create</span>" to add one!
                    </div>
                )}
            </div>
            
            {/* Admin Dashboard Link */}
            <div className="w-full px-6 mt-auto pb-6">
                <Link to="/Admin" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors border-t border-gray-800 pt-6">
                    <AdjustmentsHorizontalIcon className="w-5 h-5" />
                    <span className="font-medium text-sm">Admin Dashboard</span>
                </Link>
            </div>
        </div>
    )
}

export default Sidebar;
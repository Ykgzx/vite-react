import { useState, useEffect } from 'react';
import { UserIcon, Cog6ToothIcon, ArrowUpOnSquareIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";

interface Playlist {
  id: string;
  name: string;
  description: string;
  coverImageUrl: string;
}

function Profile() {
    const [playlists, setPlaylists] = useState<Playlist[]>([]);

    useEffect(() => {
        fetch('http://localhost:8787/api/playlists')
            .then(res => res.json())
            .then(data => setPlaylists(data))
            .catch(error => console.error('Error fetching playlists:', error));
    }, []);

    return (
        <>
            <div className="min-h-screen text-white bg-gray-900 pt-22 md:pt-22 px-4 pb-12">
                <div className='flex flex-col items-center justify-center gap-4 pt-16'>
                    <UserIcon className="text-blue-500 bg-gray-800 p-3 rounded-full w-32 h-32 flex justify-center items-center" />
                    <div className="flex flex-col gap-1 items-center justify-center">
                        <h1 className="text-4xl text-center">John Doe</h1>
                        <div className="flex gap-1">
                            <div className="flex items-center justify-center gap-1">
                                <p className="text-center">Follower</p>
                                <div>0</div>
                            </div>
                            •
                            <div className="flex items-center justify-center gap-1">
                                <p className="text-center">Following</p>
                                <div>0</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center justify-center gap-4 pt-6">
                    <div className="flex items-center justify-center border p-2 rounded-full bg-gray-800 cursor-pointer hover:bg-gray-700 transition-colors">
                        <h1 className="text-sm text-center px-2">Edit Profile</h1>
                    </div>
                    <ArrowUpOnSquareIcon className="h-9 w-9 text-gray-500 cursor-pointer hover:text-white transition-colors" />
                    <Cog6ToothIcon className="h-9 w-9 text-gray-500 cursor-pointer hover:text-white transition-colors" />
                    <EllipsisHorizontalIcon className="h-9 w-9 text-gray-500 cursor-pointer hover:text-white transition-colors" />
                </div>
                <div className="pt-14 pl-8">
                    <h1 className="text-2xl font-bold mb-6">Playlists</h1>
                    <div className="space-y-4">
                        {playlists.length > 0 ? (
                            playlists.map(playlist => (
                                <div key={playlist.id} className="flex items-center justify-start gap-4 p-2 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer w-full max-w-md">
                                    <div className="w-16 h-16 bg-gray-800 rounded-md overflow-hidden flex-shrink-0">
                                        {playlist.coverImageUrl ? (
                                            <img src={playlist.coverImageUrl} alt={playlist.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-500">img</div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h1 className="text-lg font-bold truncate">{playlist.name}</h1>
                                        <p className="text-sm text-gray-400 truncate">{playlist.description || 'No description'}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500">No playlists found.</p>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default Profile
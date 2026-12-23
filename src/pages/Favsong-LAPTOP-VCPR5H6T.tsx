import { useState, useEffect } from 'react';
import { MinusCircleIcon } from "@heroicons/react/24/outline";
import { useAudioPlayer } from '../context/AudioPlayerContext';

interface Song {
  id: string;
  name: string;
  artists: string;
  image: string;
  audioUrl: string;
}

function Favsong() {
    const [songs, setSongs] = useState<Song[]>([]);
    const { playSong } = useAudioPlayer();

    useEffect(() => {
        fetch('http://localhost:8787/api/songs')
            .then(res => res.json())
            .then(data => {
                // Formatting data similarly to Trendingsong
                const formattedData = data.map((song: any) => ({
                    id: String(song.id),
                    name: song.name || song.title,
                    artists: song.artists || 'Unknown Artist',
                    image: song.image || '/btf.png',
                    audioUrl: song.audioUrl,
                }));
                setSongs(formattedData);
            })
            .catch(error => console.error('Error fetching songs:', error));
    }, []);

    const removeSong = (id: string) => {
        setSongs(songs.filter(song => song.id !== id));
    };

    return (
        <>
            <div className="min-h-screen text-white bg-gray-900 pt-24 md:pt-24 px-4 pb-12">
                <h1 className="text-white text-2xl font-bold flex justify-center items-center mb-10">My Favorite Songs</h1>
                
                <div className="max-w-2xl mx-auto space-y-4">
                    {songs.length > 0 ? (
                        songs.map(song => (
                            <div 
                                key={song.id} 
                                onClick={() => playSong(song)}
                                className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer group"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-gray-700 rounded-md overflow-hidden flex-shrink-0 relative">
                                        <img src={song.image} alt={song.name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h1 className="text-lg font-medium text-white truncate">{song.name}</h1>
                                        <h2 className="text-sm text-gray-400 truncate">{song.artists}</h2>
                                    </div>
                                </div>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); removeSong(song.id); }} 
                                    className="p-2 hover:bg-gray-700 rounded-full transition-colors"
                                >
                                    <MinusCircleIcon className="h-6 w-6 text-red-500 hover:text-red-400" />
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-gray-500 mt-10">
                            No favorite songs found.
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Favsong
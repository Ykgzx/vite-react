import { useState } from 'react';

function Admin() {
  const [title, setTitle] = useState('');
  const [artistName, setArtistName] = useState('');
  const [albumName, setAlbumName] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setAudioFile(file);
    if (file) {
      const audio = new Audio(URL.createObjectURL(file));
      audio.onloadedmetadata = () => {
        setDurationSeconds(Math.round(audio.duration));
      };
    } else {
      setDurationSeconds(0);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !artistName || !audioFile) {
      setMessage({ type: 'error', text: 'Please fill all required fields.' });
      return;
    }

    setIsUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('artistName', artistName);
    if (albumName) {
      formData.append('albumName', albumName);
    }
    formData.append('durationSeconds', durationSeconds.toString());
    formData.append('audio', audioFile);
    if (coverImage) {
      formData.append('coverImage', coverImage);
    }

    try {
      const response = await fetch('http://localhost:8787/api/songs/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      setMessage({ type: 'success', text: 'Song uploaded successfully!' });
      // Reset form
      setTitle('');
      setArtistName('');
      setAlbumName('');
      setDurationSeconds(0);
      setAudioFile(null);
      setCoverImage(null);
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Failed to upload song.' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen text-white bg-gray-900 pt-24 px-8 pb-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Admin Dashboard</h1>
        
        <div className="bg-gray-800/50 p-8 rounded-2xl border border-gray-700/50 shadow-2xl backdrop-blur-sm">
          <h2 className="text-xl font-semibold mb-6">Upload New Song</h2>
          
          {message && (
            <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Song Title *</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g. Shape of You"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Artist Name *</label>
                <input 
                  type="text" 
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="e.g. Ed Sheeran"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Album Name (Optional)</label>
                <input 
                  type="text" 
                  value={albumName}
                  onChange={(e) => setAlbumName(e.target.value)}
                  className="w-full bg-gray-900/50 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="e.g. Divide"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Audio File * (.mp3, .wav)</label>
                <div className="relative border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-indigo-500 transition-colors bg-gray-900/30 h-32 flex flex-col justify-center">
                  <input 
                    type="file" 
                    accept="audio/mpeg,audio/wav"
                    onChange={handleAudioChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="pointer-events-none">
                    {audioFile ? (
                      <div>
                        <div className="text-indigo-400 font-medium truncate px-2">{audioFile.name}</div>
                        {durationSeconds > 0 && <div className="text-xs text-gray-400 mt-1">Duration: {Math.floor(durationSeconds / 60)}:{String(durationSeconds % 60).padStart(2, '0')}</div>}
                      </div>
                    ) : (
                      <div>
                        <svg className="mx-auto h-8 w-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                        <span className="text-gray-400 text-sm">Upload Audio</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Cover Image (Optional)</label>
                <div className="relative border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-indigo-500 transition-colors bg-gray-900/30 h-32 flex flex-col justify-center">
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setCoverImage(e.target.files ? e.target.files[0] : null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="pointer-events-none">
                    {coverImage ? (
                      <div className="text-indigo-400 font-medium truncate px-2">{coverImage.name}</div>
                    ) : (
                      <div>
                        <svg className="mx-auto h-8 w-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-gray-400 text-sm">Upload Image</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isUploading}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                isUploading 
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white hover:shadow-indigo-500/25'
              }`}
            >
              {isUploading ? 'Uploading to R2...' : 'Upload Song'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Admin;

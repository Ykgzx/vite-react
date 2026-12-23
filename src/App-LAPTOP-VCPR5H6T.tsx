import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Proflie from './pages/Profile';
import Favsong from './pages/Favsong';
import Login from './pages/Login';
import Admin from './pages/Admin';

import { AudioPlayerProvider } from './context/AudioPlayerContext';
import AudioPlayer from './components/AudioPlayer';

import { AuthProvider } from './context/AuthContext';

function App() {
 
  return (
    <AuthProvider>
      <AudioPlayerProvider>
        <Navbar />
        <div className="flex flex-col">
          <Sidebar />
          <div className='min-h-screen bg-gray-50 font-sans pl-72'>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/Profile" element={<Proflie />} />
              <Route path="/Favsong" element={<Favsong />} />
              <Route path="/Login" element={<Login />} />
              <Route path="/Admin" element={<Admin />} />
            </Routes>
          </div>
        </div>
        <AudioPlayer />
      </AudioPlayerProvider>
    </AuthProvider>
  )
}

export default App

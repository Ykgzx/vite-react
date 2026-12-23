import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Proflie from './pages/Profile';
import Favsong from './pages/Favsong';
import Login from './pages/Login';

function App() {
 
  return (
    <>
      <Navbar />
      <div className="flex flex-col">
        <Sidebar />
        <div className='min-h-screen bg-gray-50 font-sans pl-72'>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/Profile" element={<Proflie />} />
            <Route path="/Favsong" element={<Favsong />} />
            <Route path="/Login" element={<Login />} />
          </Routes>
        </div>
      </div>

    </>
  )
}

export default App

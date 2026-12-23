import { NavLink } from 'react-router-dom';
import { HomeIcon, MagnifyingGlassIcon, UserIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <>
            <nav className="fixed h-20 w-full bg-black text-white flex items-center justify-between px-10 z-30">
                <div>
                    <NavLink to="/"><HomeIcon className="text-indigo-500 bg-gray-800 p-4 rounded-full w-14 h-14 flex justify-center items-center hover:bg-gray-700 transition" /></NavLink>
                </div>
                <div className='flex justify-center items-center gap-2'>
                    <MagnifyingGlassIcon className="text-gray-400 bg-gray-800 p-3 rounded-full w-12 h-12 flex justify-center items-center" />
                    <input type="text" className="border border-gray-700 rounded-full p-2 w-64 bg-gray-900 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" placeholder='Find Something You Want'/>
                </div>
                <div className='flex justify-center items-center gap-6'>
                    <NavLink to="/Favsong"><h1 className='text-white text-sm font-bold border border-gray-700 rounded-full p-2 px-4 flex justify-center items-center hover:bg-gray-800 transition-colors'>My Favorite Song</h1></NavLink>
                    
                    {isAuthenticated ? (
                        <>
                            <div className="flex items-center gap-3 bg-gray-800 rounded-full pr-4 p-1 border border-gray-700">
                                <NavLink to="/Profile">
                                    <div className='bg-indigo-500/20 p-2 rounded-full w-10 h-10 flex justify-center items-center hover:bg-indigo-500/30 transition-colors'>
                                        <UserIcon className='text-indigo-400 w-6 h-6' />
                                    </div>
                                </NavLink>
                                <span className="text-sm font-bold truncate max-w-[100px] text-gray-200">{user?.name}</span>
                            </div>
                            <button onClick={logout} className="text-red-400 hover:text-red-300 transition-colors bg-gray-800 p-2.5 rounded-full border border-gray-700 hover:bg-gray-700" title="Logout">
                                <ArrowRightOnRectangleIcon className="w-6 h-6" />
                            </button>
                        </>
                    ) : (
                        <NavLink to="/Login"><h1 className='text-indigo-400 text-sm font-bold border border-indigo-500/50 rounded-full p-2 px-4 flex justify-center items-center hover:bg-indigo-500/10 transition-colors'>Login / Register</h1></NavLink>
                    )}
                </div>
            </nav>
        </>
    )
}

export default Navbar
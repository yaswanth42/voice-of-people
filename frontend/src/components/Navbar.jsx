import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Hexagon } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (location.pathname === '/login') return null;

  return (
    <nav className="bg-[#05050A]/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.2)]">
              <Hexagon className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight font-outfit">Voice of the People</h1>
              <p className="text-[11px] uppercase tracking-widest text-indigo-400 font-semibold">Civic Intelligence Platform</p>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-6">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs text-indigo-300">{user.role}</p>
              </div>
              <div className="w-px h-8 bg-white/10 hidden sm:block"></div>
              <button 
                onClick={handleLogout}
                className="p-2.5 text-slate-400 hover:text-rose-400 hover:bg-white/5 rounded-xl transition-all border border-transparent hover:border-white/5"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Cpu, LayoutDashboard, Database, BarChart3, LogOut, UploadCloud, Play } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { to: '/datasets', label: 'Datasets', icon: <Database className="w-3.5 h-3.5" /> },
    { to: '/ocr-parser', label: 'OCR Ingestor', icon: <UploadCloud className="w-3.5 h-3.5" /> },
    { to: '/run-benchmark', label: 'Runner', icon: <Play className="w-3.5 h-3.5" /> },
    { to: '/leaderboard', label: 'Leaderboard', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  return (
    <nav className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
        
        {/* Brand/Logo */}
        <NavLink to="/" className="flex items-center gap-2 text-white">
          <div className="p-1 bg-zinc-900 rounded border border-zinc-800">
            <Cpu className="w-4 h-4 text-zinc-300" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-white">
            IndicParam-Eval
          </span>
        </NavLink>

        {/* Center Nav Links */}
        <div className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium tracking-tight transition-all border ${
                  isActive
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200 border-transparent hover:bg-zinc-900/60'
                }`
              }
            >
              {item.icon}
              <span className="hidden md:inline">{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Right Info & Logout */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-xs font-medium text-zinc-200 leading-none">{user.name}</span>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium mt-1">
              Analyst
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-transparent hover:bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium rounded-md px-3 py-1.5 transition-all cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

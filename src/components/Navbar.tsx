import React from 'react';
import { Link, useNavigate } from 'react-router';
import { User, LogOut, ShieldAlert } from 'lucide-react';
import { User as UserType } from '../types';

interface NavbarProps {
  user: UserType | null;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const navigate = useNavigate();

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <Link to="/" className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-red-600 to-red-700 flex items-center justify-center shadow-lg">
          <ShieldAlert className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="text-2xl font-bold tracking-tight text-gray-900">ResQ Force</span>
          <p className="text-xs text-gray-500 -mt-0.5">Emergency Response</p>
        </div>
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <>
            <div 
              className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 px-4 py-2 rounded-xl transition-all"
              onClick={() => navigate('/profile')}
            >
              <div className="w-11 h-11 rounded-xl bg-linear-to-br from-blue-100 to-blue-200 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </>
        ) : (
          <div className="flex gap-3">
            <Link 
              to="/login" 
              className="px-5 py-2.5 text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all"
            >
              Login
            </Link>
            <Link 
              to="/signup" 
              className="px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-sm hover:shadow-md"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
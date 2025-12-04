import React from 'react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onNavigate, currentPage }) => {
  return (
    <div className="min-h-screen bg-[#0B1120] text-gray-100 font-sans flex flex-col relative overflow-x-hidden">
       {/* Background Grid Effect */}
      <div className="fixed inset-0 z-0 pointer-events-none" 
           style={{
             backgroundImage: 'radial-gradient(circle at 50% 0%, #172a45 0%, transparent 50%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
             backgroundSize: '100% 100%, 40px 40px, 40px 40px'
           }}>
      </div>

      <nav className={`border-b border-white/5 bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300 ${!user ? 'border-transparent bg-transparent' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center cursor-pointer group" onClick={() => onNavigate('landing')}>
              <div className="flex-shrink-0 flex items-center gap-2">
                <svg className="w-6 h-6 text-brand-500 group-hover:text-brand-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent group-hover:from-brand-400 group-hover:to-white transition-all">
                  ScamDunk
                </span>
                {user?.plan === 'PAID' && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gradient-to-r from-brand-500 to-emerald-400 text-dark-900 ml-1">
                    PRO
                  </span>
                )}
              </div>
            </div>
            
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {user ? (
                  <>
                    <button 
                      onClick={() => onNavigate('dashboard')}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentPage === 'dashboard' ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                    >
                      Scanner
                    </button>
                    <button 
                      onClick={() => onNavigate('account')}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentPage === 'account' ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                    >
                      Account
                    </button>
                    <button 
                      onClick={onLogout}
                      className="text-gray-400 hover:text-red-400 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <button onClick={() => onNavigate('landing')} className="text-gray-300 hover:text-white px-4 py-2 rounded-md text-sm font-medium transition-all">
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col relative z-10 w-full max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  );
};
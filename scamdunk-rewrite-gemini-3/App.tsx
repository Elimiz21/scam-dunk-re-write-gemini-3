import React, { useState, useEffect } from 'react';
import { User } from './types';
import { getCurrentUser, logout } from './lib/auth';
import { supabase } from './lib/supabase';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AccountPage } from './pages/AccountPage';

type View = 'landing' | 'dashboard' | 'account';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('landing');
  const [limitReachedRedirect, setLimitReachedRedirect] = useState(false);

  useEffect(() => {
    // Initial Session Check
    getCurrentUser().then(u => {
      if (u) {
        setUser(u);
        setView('dashboard');
      }
    });

    // Listen for Auth Changes (Magic Link login, etc)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const u = await getCurrentUser();
        setUser(u);
        if (view === 'landing') setView('dashboard');
      } else {
        setUser(null);
        setView('landing');
      }
    });

    return () => subscription.unsubscribe();
  }, [view]);

  const handleLoginSuccess = async () => {
    const u = await getCurrentUser();
    setUser(u);
    setView('dashboard');
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setView('landing');
  };

  const handleNavigate = (v: string) => {
    setView(v as View);
  };

  const handleLimitReached = () => {
    setLimitReachedRedirect(true);
    setView('account');
  };

  let content;
  if (!user) {
    content = <LandingPage onLoginSuccess={() => {/* handled by auth listener */}} onGuestEntry={() => { alert("Please sign up to use the live version."); }} />;
  } else {
    switch (view) {
      case 'dashboard':
        content = <DashboardPage user={user} onLimitReached={handleLimitReached} />;
        break;
      case 'account':
        content = (
          <div className="space-y-4 pt-4">
            {limitReachedRedirect && (
              <div className="max-w-2xl mx-auto bg-red-900/30 border border-red-500/50 p-4 rounded-lg flex justify-between items-center animate-pulse">
                <span className="text-red-200 font-medium">Monthly scan limit reached. Please upgrade to continue.</span>
                <button onClick={() => setLimitReachedRedirect(false)} className="text-red-200 hover:text-white">&times;</button>
              </div>
            )}
            <AccountPage user={user} onUserUpdate={setUser} />
          </div>
        );
        break;
      default:
        content = <DashboardPage user={user} onLimitReached={handleLimitReached} />;
    }
  }

  return (
    <Layout 
      user={user} 
      onLogout={handleLogout} 
      onNavigate={handleNavigate}
      currentPage={view}
    >
      {content}
    </Layout>
  );
}

export default App;
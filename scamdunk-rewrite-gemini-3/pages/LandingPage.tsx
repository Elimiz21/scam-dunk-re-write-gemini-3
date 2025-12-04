import React, { useState } from 'react';
import { loginWithEmail } from '../lib/auth';
import { User } from '../types';

interface LandingPageProps {
  onLoginSuccess: (user: User) => void;
  onGuestEntry: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLoginSuccess, onGuestEntry }) => {
  const [email, setEmail] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setMessage('');
    
    const { error } = await loginWithEmail(email);
    setLoading(false);
    
    if (error) {
      setMessage('Error logging in. Please try again.');
    } else {
      setMessage('Magic link sent! Check your email to login.');
    }
  };

  if (showAuth) {
     return (
        <div className="flex flex-col items-center justify-center flex-grow px-4 animate-fade-in relative z-20">
           <div 
             className="absolute inset-0 z-0 bg-dark-900/80 backdrop-blur-sm"
             onClick={() => setShowAuth(false)}
           ></div>
           
           <div className="w-full max-w-md bg-[#131B2C] rounded-2xl shadow-2xl border border-white/10 p-8 relative z-10">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-bold text-white tracking-tight">Login / Sign Up</h2>
                 <button onClick={() => setShowAuth(false)} className="text-gray-500 hover:text-white transition-colors">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                 </button>
              </div>
              
              {!message ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-xs uppercase tracking-wider font-semibold text-gray-500 mb-2">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                      placeholder="name@example.com"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-4 rounded-lg font-bold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-brand-900/20 transition-all transform active:scale-[0.98] disabled:opacity-50"
                  >
                    {loading ? 'Sending...' : 'Send Magic Link'}
                  </button>
                </form>
              ) : (
                <div className="text-center py-8">
                  <div className="text-green-400 mb-2 text-xl">✓ Link Sent</div>
                  <p className="text-gray-400">{message}</p>
                </div>
              )}
           </div>
        </div>
     )
  }

  return (
    <div className="flex flex-col items-center justify-center flex-grow px-4 pb-20 relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[400px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none mix-blend-screen" />

      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8 mt-10 md:mt-0">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-xl animate-fade-in-down">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
          </span>
          <span className="text-brand-100 text-xs font-semibold tracking-wide uppercase">AI Risk Engine Live</span>
        </div>

        {/* Hero Text */}
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-white leading-[1.1] drop-shadow-2xl">
            Detect Financial Fraud <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-emerald-300 to-cyan-300">
              Before You Invest.
            </span>
          </h1>
          
          <p className="text-lg md:text-2xl text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">
            The institutional-grade risk analyzer for retail traders. 
            Instantly spot pump-and-dump schemes, red flags, and manipulative language in any stock pitch.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mt-8">
          <button 
            onClick={() => setShowAuth(true)}
            className="w-full sm:w-auto px-10 py-4 bg-white text-dark-900 rounded-xl font-bold text-lg hover:bg-gray-100 hover:scale-105 transition-all shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] flex items-center justify-center gap-3 group"
          >
            Launch Scanner
            <svg className="w-5 h-5 text-dark-900 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left max-w-4xl mx-auto">
           <FeatureCard 
             icon="⚡" 
             title="Real-time Scoring" 
             desc="Deterministic algorithms analyze price action and volume anomalies instantly."
           />
           <FeatureCard 
             icon="🧠" 
             title="Behavioral AI" 
             desc="Large Language Models detect psychological pressure and manipulative sales tactics."
           />
           <FeatureCard 
             icon="🛡️" 
             title="Risk Shield" 
             desc="Protect your capital by identifying structural red flags in microcap and OTC stocks."
           />
        </div>

      </div>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="p-6 rounded-2xl bg-dark-800/50 border border-white/5 backdrop-blur-sm hover:border-white/10 transition-colors">
    <div className="text-3xl mb-4">{icon}</div>
    <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
  </div>
);
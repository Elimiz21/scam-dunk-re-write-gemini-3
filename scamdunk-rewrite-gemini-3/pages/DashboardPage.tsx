import React, { useState, useRef, useEffect } from 'react';
import { User, CheckRequest, RiskResponse, ChatMessage } from '../types';
import { checkStock } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

interface DashboardPageProps {
  user: User;
  onLimitReached: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ user, onLimitReached }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello ${user.plan === 'PAID' ? 'Pro Member' : 'Trader'}. I'm connected to the live market. Enter a ticker (e.g., AAPL) and paste any pitch text to check for fraud signals.`,
      timestamp: Date.now()
    }
  ]);
  const [inputPitch, setInputPitch] = useState('');
  const [inputTicker, setInputTicker] = useState('');
  
  // Loading State
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>('');

  const [showHelp, setShowHelp] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  
  // Toggles
  const [showSettings, setShowSettings] = useState(false);
  const [unsolicited, setUnsolicited] = useState(false);
  const [highReturns, setHighReturns] = useState(false);
  const [urgency, setUrgency] = useState(false);
  const [secrecy, setSecrecy] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingStep]);

  const handleSend = async () => {
    if ((!inputPitch && !inputTicker) || isLoading) return;

    let finalTicker = inputTicker.toUpperCase();
    let finalPitch = inputPitch;

    // Simple heuristic: If no ticker, try to find a capitalized word of 3-5 chars at start of pitch
    if (!finalTicker && finalPitch) {
       const possibleTicker = finalPitch.match(/\b[A-Z]{3,5}\b/);
       if (possibleTicker) finalTicker = possibleTicker[0];
    }

    if (!finalTicker) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        text: 'I need a valid US stock ticker (e.g., AAPL, TSLA) to perform the analysis. Please provide one.',
        timestamp: Date.now()
      }]);
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: finalPitch ? `Check ${finalTicker}: ${finalPitch}` : `Analyze ${finalTicker}`,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputPitch('');
    setInputTicker(''); 
    setIsLoading(true);
    setLoadingStep('Fetching Market Data...');

    try {
      const request: CheckRequest = {
        ticker: finalTicker,
        pitchText: finalPitch,
        context: { unsolicited, promisesHighReturns: highReturns, urgencyPressure: urgency, secrecyInsideInfo: secrecy }
      };

      // Simulate step progression for UX if backend is fast, or to show activity
      const stepTimer = setTimeout(() => setLoadingStep('Analyzing Risk Patterns...'), 2000);
      const stepTimer2 = setTimeout(() => setLoadingStep('Generating AI Narrative...'), 4500);

      const response = await checkStock(request);
      
      clearTimeout(stepTimer);
      clearTimeout(stepTimer2);

      if ('error' in response && response.error === 'LIMIT_REACHED') {
        onLimitReached();
        setIsLoading(false);
        return;
      }

      const report = response as RiskResponse;
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        report: report,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMsg]);
      
    } catch (e: any) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        text: e.message || "I encountered an error connecting to the analysis engine. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] w-full max-w-5xl mx-auto relative">
      
      {/* Help Modal / Overlay */}
      {showHelp && (
        <div className="absolute inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-dark-900/80 backdrop-blur-md animate-fade-in" onClick={() => setShowHelp(false)}>
           <div className="bg-[#1e293b] border border-white/10 p-6 rounded-2xl shadow-2xl max-w-lg w-full relative" onClick={e => e.stopPropagation()}>
              <button 
                onClick={() => setShowHelp(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="flex items-center gap-3 mb-4 text-brand-400">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-bold text-white">What should I scan?</h3>
              </div>
              
              <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                ScamDunk uses AI to analyze patterns in unstructured text. For the most accurate risk assessment, paste:
              </p>

              <div className="space-y-4">
                 <div className="flex gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="w-8 h-8 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0">
                       <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.194 0zM4.69 16.742a.596.596 0 0 1-.502-.857c.074-.13.91-1.614 2.875-1.614.992 0 2.22.486 3.018.913-1.636 1.488-3.728 1.957-5.39 1.558zm6.577 1.815c-1.396.652-3.864.558-5.71-.168 1.874-.738 4.218-1.558 5.71.168zm2.457-1.12c-.525-.85-.806-1.503-.984-2.112-1.696-2.22-4.524-2.22-4.524-2.22-.505 1.532-1.258 2.768-1.745 3.393-.167-2.678 1.25-5.266 3.738-6.666 3.864-2.176 8.528.272 8.167 4.93-.16 2.062-2.126 3.01-3.652 2.675-.245-.968-.69-1.57-.998-1.998z"/></svg>
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-semibold">Social Media DMs</h4>
                      <p className="text-xs text-gray-400">Copy messages from "Advisors" on Telegram, WhatsApp, or Instagram.</p>
                    </div>
                 </div>
                 
                 <div className="flex gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="w-8 h-8 rounded bg-green-500/20 text-green-400 flex items-center justify-center flex-shrink-0">
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-semibold">Newsletters & Emails</h4>
                      <p className="text-xs text-gray-400">Paste the body of emails promising "exclusive stock picks".</p>
                    </div>
                 </div>

                 <div className="flex gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="w-8 h-8 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"/></svg>
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-semibold">Discord & Reddit</h4>
                      <p className="text-xs text-gray-400">Forward text from "Pump" groups or "Moonshot" threads.</p>
                    </div>
                 </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 text-center">
                <button onClick={() => setShowHelp(false)} className="px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-full transition-colors">
                  I Understand, Let's Scan
                </button>
              </div>
           </div>
        </div>
      )}

      
      {/* Chat Area */}
      <div className="flex-grow overflow-y-auto px-4 py-8 space-y-8 custom-scrollbar scroll-smooth">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            
            {/* Assistant Avatar */}
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-900/50 mt-1">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
            )}

            <div className={`max-w-[90%] md:max-w-[75%] flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              
              {msg.text && (
                <div className={`px-5 py-3.5 rounded-2xl text-sm md:text-base leading-relaxed shadow-md
                  ${msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-[#1e293b] border border-dark-600 text-gray-200 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {msg.report && (
                <ReportCard report={msg.report} />
              )}
              
              <span className="text-[10px] text-gray-600 px-1 opacity-60 font-medium">
                {msg.role === 'assistant' ? 'ScamDunk AI' : 'You'} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>

            {/* User Avatar */}
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0 border border-gray-600 mt-1">
                <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            )}

          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-4 animate-fade-in">
             <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0 animate-pulse">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
             </div>
             <div className="bg-[#1e293b] border border-dark-600 px-5 py-4 rounded-2xl rounded-tl-none flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce delay-75"></div>
                  <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce delay-150"></div>
                </div>
                <span className="text-xs text-brand-400 font-medium tracking-wide animate-pulse">
                  {loadingStep || 'Initializing...'}
                </span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#0B1120]/80 backdrop-blur-lg border-t border-white/5 sticky bottom-0 z-20">
        
        {/* Context Toggles Slide-up */}
        {showSettings && (
          <div className="mb-3 p-3 bg-dark-800/90 rounded-xl border border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-fade-in-up backdrop-blur-md shadow-2xl">
            <Toggle label="Unsolicited DM" checked={unsolicited} onChange={setUnsolicited} />
            <Toggle label="Guaranteed Returns" checked={highReturns} onChange={setHighReturns} />
            <Toggle label="Urgency" checked={urgency} onChange={setUrgency} />
            <Toggle label="Inside Info" checked={secrecy} onChange={setSecrecy} />
          </div>
        )}

        {/* Input Bar */}
        <div className="relative flex flex-col md:flex-row gap-3 bg-dark-900 border border-dark-600 rounded-2xl p-2 shadow-2xl shadow-black/50 ring-1 ring-white/5 focus-within:ring-brand-500/50 transition-all">
          
          <div className="md:w-32 flex-shrink-0 relative group">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-bold">$</span>
            <input
              type="text"
              value={inputTicker}
              onChange={(e) => setInputTicker(e.target.value.toUpperCase())}
              placeholder="TICKER"
              className="w-full h-full bg-dark-800 text-white font-bold pl-6 placeholder-gray-600 rounded-xl border border-transparent focus:border-brand-500/50 focus:bg-dark-700 focus:outline-none px-3 py-3 text-sm transition-all text-center md:text-left"
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
          </div>

          <textarea
            ref={inputRef}
            value={inputPitch}
            onChange={(e) => setInputPitch(e.target.value)}
            placeholder="Paste pitch text here (email, dm, post)..."
            rows={1}
            className="flex-grow bg-transparent text-white placeholder-gray-500 px-3 py-3 focus:outline-none resize-none min-h-[48px] max-h-32 custom-scrollbar text-sm md:text-base leading-relaxed"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />

          <div className="flex items-center gap-2 pr-1 pb-1 md:pb-0 justify-end md:justify-start">
             {/* Info/Help Button */}
             <button 
               onClick={() => setShowHelp(true)}
               className="p-2.5 rounded-xl text-brand-400 bg-brand-500/10 hover:bg-brand-500/20 hover:text-brand-300 transition-all animate-pulse"
               title="What should I scan?"
             >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
             </button>

             <button 
               onClick={() => setShowSettings(!showSettings)}
               className={`p-2.5 rounded-xl transition-colors ${showSettings ? 'bg-brand-500/20 text-brand-400' : 'text-gray-500 hover:text-white hover:bg-dark-700'}`}
               title="Context Filters"
             >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
             </button>

             <button 
               onClick={handleSend}
               disabled={isLoading || (!inputTicker && !inputPitch)}
               className="p-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-brand-900/40"
             >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-components

const ReportCard: React.FC<{ report: RiskResponse }> = ({ report }) => (
  <div className="w-full bg-[#1e293b] border border-white/10 rounded-xl overflow-hidden shadow-xl mt-3 animate-fade-in group hover:border-white/20 transition-all">
    {/* Header */}
    <div className="bg-dark-900/50 p-4 border-b border-white/5 flex justify-between items-start">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-white font-bold border border-white/10">
          {report.stockSummary.ticker}
        </div>
        <div>
          <h3 className="font-bold text-gray-200 text-sm">{report.stockSummary.companyName}</h3>
          <p className="text-xs text-gray-500">${report.stockSummary.price?.toFixed(2)} • {report.stockSummary.exchange} • <span className="text-brand-500">Live Data</span></p>
        </div>
      </div>
      <RiskBadge level={report.riskLevel} />
    </div>

    <div className="p-5 space-y-5">
      <div className="bg-brand-500/5 border-l-2 border-brand-500 pl-4 py-2 rounded-r">
        <h4 className="font-medium text-brand-200 text-sm leading-relaxed tracking-wide">
          "{report.narrative.header}"
        </h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
           <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-3">Market Red Flags</span>
           <ul className="space-y-2">
              {report.narrative.stockRedFlags.length > 0 ? (
                report.narrative.stockRedFlags.slice(0, 3).map((f, i) => (
                  <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                    <svg className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span className="leading-snug">{f}</span>
                  </li>
                ))
              ) : <li className="text-xs text-gray-500 italic">No critical anomalies detected.</li>}
           </ul>
        </div>
        <div>
           <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-3">Behavioral Signals</span>
           <ul className="space-y-2">
              {report.narrative.behaviorRedFlags.length > 0 ? (
                report.narrative.behaviorRedFlags.slice(0, 3).map((f, i) => (
                  <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                    <svg className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span className="leading-snug">{f}</span>
                  </li>
                ))
              ) : <li className="text-xs text-gray-500 italic">No manipulative patterns detected.</li>}
           </ul>
        </div>
      </div>
      
      {/* Suggestions */}
      <div className="pt-4 border-t border-white/5">
         <div className="flex flex-wrap gap-2">
           {report.narrative.suggestions.slice(0,3).map((s, i) => (
             <span key={i} className="px-2.5 py-1 bg-dark-700/50 rounded-md text-[10px] text-gray-300 border border-white/5 hover:bg-dark-700 transition-colors cursor-default">{s}</span>
           ))}
         </div>
      </div>
    </div>
  </div>
);

const Toggle: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ label, checked, onChange }) => (
  <button
    onClick={() => onChange(!checked)}
    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs transition-all border ${
      checked 
        ? 'bg-red-500/10 border-red-500/40 text-red-200' 
        : 'bg-dark-900 border-dark-600 text-gray-400 hover:bg-dark-700 hover:border-gray-500'
    }`}
  >
    <span className="font-medium">{label}</span>
    <div className={`w-2 h-2 rounded-full ml-2 transition-colors ${checked ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-dark-600'}`}></div>
  </button>
);
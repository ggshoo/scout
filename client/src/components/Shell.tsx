import React from 'react';

interface Props {
  joinCode?: string;
  children: React.ReactNode;
}

/** Page frame shared by every screen: title bar, room code pill, footer. */
export default function Shell({ joinCode, children }: Props) {
  const copyLink = () => {
    if (!joinCode) return;
    const url = `${window.location.origin}?code=${joinCode}`;
    navigator.clipboard.writeText(url).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="p-4 max-w-4xl mx-auto w-full flex-grow">
        <div className="flex justify-between items-center mb-8 gap-4">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tighter text-gray-900 uppercase">
            Scout Multiplayer
          </h1>
          {joinCode && (
            <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border-2 border-gray-900 flex items-center gap-3">
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                  Room Code
                </p>
                <p className="text-xl font-mono font-black text-blue-600 leading-tight">{joinCode}</p>
              </div>
              <button
                onClick={copyLink}
                title="Copy invite link"
                className="p-2 hover:bg-blue-50 rounded-full transition-colors text-blue-400 hover:text-blue-600"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </button>
            </div>
          )}
        </div>
        {children}
      </div>
      <footer className="w-full text-center py-10 mt-auto">
        <p className="text-[13px] font-bold text-gray-400 uppercase tracking-[0.15em] flex items-center justify-center gap-1">
          Made with <span className="heart">❤️</span> by Becky for Gigi
        </p>
      </footer>
    </div>
  );
}

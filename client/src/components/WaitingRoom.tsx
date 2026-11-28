import React, { useState } from 'react';
import { RoomState } from 'shared';

interface Props {
  roomState: RoomState;
  myPlayerId: string;
}

export default function WaitingRoom({ roomState, myPlayerId }: Props) {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    const url = `${window.location.origin}?code=${roomState.joinCode}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {});
  };

  const leave = () => {
    sessionStorage.removeItem('scout_roomId');
    sessionStorage.removeItem('scout_playerId');
    window.location.href = window.location.origin;
  };

  return (
    <div className="max-w-md mx-auto mt-10 sm:mt-20 p-10 sm:p-12 text-center panel-lg">
      <div className="relative w-24 h-24 mx-auto mb-10">
        <div className="absolute inset-0 border-8 border-gray-900/10 rounded-full" />
        <div className="absolute inset-0 border-8 border-blue-600 rounded-full border-t-transparent animate-spin" />
      </div>

      <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter italic mb-4">
        Waiting for opponent…
      </h2>
      <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-2">Share this code</p>
      <p className="text-5xl font-mono font-black text-blue-600 tracking-widest mb-8">{roomState.joinCode}</p>

      <div className="space-y-3 mb-8 text-left">
        {roomState.players.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
          >
            <span
              className={`w-3 h-3 rounded-full border-2 border-gray-900 ${
                p.connected ? 'bg-green-500' : 'bg-gray-300'
              }`}
            />
            <span className="font-black uppercase tracking-tight">
              {p.name} {p.id === myPlayerId && <span className="text-blue-600">(you)</span>}
            </span>
          </div>
        ))}
        {roomState.players.length < 2 && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border-4 border-dashed border-gray-300 text-gray-400 font-black uppercase tracking-tight text-sm">
            <span className="w-3 h-3 rounded-full border-2 border-gray-300" />
            Player 2…
          </div>
        )}
      </div>

      <div className="space-y-4">
        <button onClick={copyLink} className="btn-outline w-full">
          {copied ? 'Link copied!' : 'Copy Invite Link'}
        </button>
        <button
          onClick={leave}
          className="w-full py-2 text-red-500 font-black uppercase tracking-widest text-[10px] hover:underline"
        >
          Leave Room
        </button>
      </div>
    </div>
  );
}

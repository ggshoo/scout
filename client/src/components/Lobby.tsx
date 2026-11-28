import React, { useState } from 'react';

interface Props {
  onCreateRoom: (name: string) => Promise<{ ok: boolean; joinCode?: string; error?: string }>;
  onJoinRoom: (code: string, name: string) => Promise<{ ok: boolean; error?: string }>;
  connected: boolean;
  prefillCode?: string;
}

export default function Lobby({ onCreateRoom, onJoinRoom, connected, prefillCode }: Props) {
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState(prefillCode ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return setError('Enter your name first.');
    setLoading(true);
    setError(null);
    const res = await onCreateRoom(name.trim());
    setLoading(false);
    if (!res.ok) setError(res.error ?? 'Could not start a match.');
  };

  const handleJoin = async () => {
    if (!name.trim()) return setError('Enter your name first.');
    if (!joinCode.trim()) return setError('Enter a room code.');
    setLoading(true);
    setError(null);
    const res = await onJoinRoom(joinCode.trim(), name.trim());
    setLoading(false);
    if (!res.ok) setError(res.error ?? 'Could not join that room.');
  };

  const busy = loading || !connected;

  return (
    <div className="max-w-md mx-auto mt-10 sm:mt-20 p-8 sm:p-10 panel-lg text-center">
      <h2 className="text-4xl font-black mb-2 text-gray-900 uppercase tracking-tighter italic">Scout Time!</h2>
      <p
        className={`text-[10px] font-black uppercase tracking-widest mb-8 ${
          connected ? 'text-green-600' : 'text-gray-400 animate-pulse'
        }`}
      >
        {connected ? '● Connected' : '○ Connecting…'}
      </p>

      <div className="space-y-6">
        <input
          type="text"
          maxLength={20}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (joinCode ? handleJoin() : handleCreate())}
          placeholder="Your name"
          className="field text-xl text-center"
        />

        <button
          onClick={handleCreate}
          disabled={busy}
          className="btn-chunky w-full py-5 bg-blue-600 hover:bg-blue-500 border-blue-900 text-xl rounded-[2rem]"
        >
          {loading ? 'Loading…' : 'Start New Match'}
        </button>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t-4 border-gray-900/10" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#fcf8f0] px-4 text-gray-400 font-black tracking-widest">Or Join Room</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <input
            type="text"
            maxLength={6}
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            placeholder="ROOM CODE"
            className="field p-5 font-mono text-2xl uppercase tracking-widest"
          />
          <button
            onClick={handleJoin}
            disabled={busy}
            className="btn-chunky w-full py-4 bg-green-500 hover:bg-green-400 border-green-800 text-xl rounded-2xl"
          >
            Join Match
          </button>
        </div>

        {error && (
          <div className="bg-red-500 text-white font-black text-sm uppercase tracking-wide px-4 py-3 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { GameState } from 'shared';

interface Props {
  state: GameState;
  myPlayerId: string;
}

/** Compact "Match Score" box: you in blue, opponent in red. */
export default function Scoreboard({ state, myPlayerId }: Props) {
  const { players, playerOrder } = state;
  const me = players[myPlayerId];
  const opp = players[playerOrder.find((id) => id !== myPlayerId) ?? ''];

  const Row = ({ label, a, b, title }: { label: string; a: number; b: number; title?: string }) => (
    <div className="flex justify-between items-center gap-6" title={title}>
      <span className="text-[11px] font-black text-gray-500 uppercase">{label}</span>
      <div className="flex gap-2 font-mono font-black text-base">
        <span className="text-blue-600">{a}</span>
        <span className="text-gray-900">|</span>
        <span className="text-red-600">{b}</span>
      </div>
    </div>
  );

  return (
    <div className="bg-white p-4 rounded-[2rem] text-right border-4 border-gray-900 shadow-[6px_6px_0_0_rgba(0,0,0,1)] min-w-[170px]">
      <p className="text-xs font-black text-gray-900 uppercase tracking-widest mb-3 pb-1 border-b-2 border-gray-100">
        Match Score
      </p>
      <div className="space-y-2">
        <Row label="Points" a={me?.totalScore ?? 0} b={opp?.totalScore ?? 0} title="Total score across rounds" />
        <Row label="Cards" a={me?.hand.length ?? 0} b={opp?.hand.length ?? 0} title="Cards in hand" />
        <Row label="Won" a={me?.capturedCards ?? 0} b={opp?.capturedCards ?? 0} title="Cards captured from beaten sets" />
      </div>
    </div>
  );
}

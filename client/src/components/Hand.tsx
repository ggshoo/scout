import React from 'react';
import { HandCard } from 'shared';
import CardView from './CardView';

interface Props {
  hand: HandCard[];
  selectedIndices: number[];
  onToggleCard: (index: number) => void;
  isMyTurn: boolean;
  phase: string;
  /** Whether we're in scout-insertion mode */
  insertMode?: boolean;
  /** In insert mode, the slot the player picked */
  insertPos?: number | null;
  onInsertHover?: (pos: number | null) => void;
  onInsertConfirm?: (pos: number) => void;
}

export default function Hand({
  hand,
  selectedIndices,
  onToggleCard,
  isMyTurn,
  phase,
  insertMode = false,
  insertPos = null,
  onInsertConfirm,
}: Props) {
  if (phase === 'lobby' || phase === 'game_end') return null;

  if (insertMode) {
    return (
      <div className="flex items-center gap-1 overflow-x-auto pt-6 pb-4 px-1">
        <InsertSlot pos={0} active={insertPos === 0} onPick={onInsertConfirm} />
        {hand.map((card, i) => (
          <div key={card.id} className="flex items-center gap-1">
            <CardView card={card} small />
            <InsertSlot pos={i + 1} active={insertPos === i + 1} onPick={onInsertConfirm} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2 pt-8 pb-4 overflow-x-auto px-2">
        {hand.map((card, i) => (
          <CardView
            key={card.id}
            card={card}
            index={i}
            selected={selectedIndices.includes(i)}
            onClick={isMyTurn ? () => onToggleCard(i) : undefined}
          />
        ))}
        {hand.length === 0 && (
          <p className="text-gray-400 font-bold uppercase text-xs italic tracking-widest w-full text-center py-6">
            No cards left
          </p>
        )}
      </div>
      {isMyTurn && hand.length > 0 && (
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
          {selectedIndices.length > 0
            ? `${selectedIndices.length} card${selectedIndices.length > 1 ? 's' : ''} selected`
            : 'Tap cards next to each other to build a set'}
        </p>
      )}
    </div>
  );
}

function InsertSlot({
  pos,
  active,
  onPick,
}: {
  pos: number;
  active: boolean;
  onPick?: (pos: number) => void;
}) {
  return (
    <button
      onClick={() => onPick?.(pos)}
      title="Insert here"
      className={`w-8 h-16 flex-shrink-0 border-4 rounded-xl transition-all transform hover:scale-110 active:scale-95 shadow-[2px_2px_0_0_rgba(0,0,0,1)] ${
        active ? 'bg-white border-blue-600 ring-4 ring-blue-300' : 'bg-blue-400 border-gray-900 hover:bg-blue-300'
      }`}
    />
  );
}

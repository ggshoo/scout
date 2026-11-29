import React from 'react';
import { TableShow } from 'shared';
import CardView from './CardView';

interface Props {
  show: TableShow | null;
  ownerName?: string;
  /** highlight the end that would be scouted */
  pendingScoutEnd?: 'left' | 'right' | null;
}

export default function TableShowView({ show, ownerName, pendingScoutEnd }: Props) {
  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="label">Active Set:</h3>
        {show && ownerName && (
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            Played by {ownerName}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-3 mt-1 p-4 bg-black/5 rounded-[1.5rem] border-2 border-dashed border-gray-400 min-h-[100px] items-center">
        {show && show.cards.length > 0 ? (
          show.cards.map((card, i) => {
            const isScoutTarget =
              (pendingScoutEnd === 'left' && i === 0) ||
              (pendingScoutEnd === 'right' && i === show.cards.length - 1);
            return <CardView key={`${card.id}-${i}`} card={card} small isScoutTarget={isScoutTarget} />;
          })
        ) : (
          <p className="text-gray-400 font-bold uppercase text-xs italic tracking-widest w-full text-center">
            No active set
          </p>
        )}
      </div>
    </div>
  );
}

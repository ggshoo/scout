import React from 'react';
import { HandCard, visibleValue } from 'shared';

interface Props {
  card: HandCard;
  index?: number;
  selected?: boolean;
  isScoutTarget?: boolean;
  onClick?: () => void;
  /** Show the other face's value under the main one */
  showBothValues?: boolean;
  /** Hide the card face (opponent's hand) */
  faceDown?: boolean;
  small?: boolean;
}

/** One bright color per value, with dark text on the light ones. */
export const VALUE_COLORS: Record<number, string> = {
  1: 'bg-pink-500 text-white',
  2: 'bg-purple-500 text-white',
  3: 'bg-blue-500 text-white',
  4: 'bg-cyan-500 text-white',
  5: 'bg-teal-500 text-white',
  6: 'bg-green-500 text-white',
  7: 'bg-lime-500 text-gray-900',
  8: 'bg-yellow-400 text-gray-900',
  9: 'bg-orange-500 text-white',
  10: 'bg-red-500 text-white',
};

export const colorFor = (v: number) => VALUE_COLORS[v] ?? 'bg-gray-500 text-white';

export function CardBack({ small = false }: { small?: boolean }) {
  return (
    <div
      className={`${small ? 'w-9 h-14' : 'w-[54px] h-20'} bg-indigo-900 border-2 border-gray-900 rounded-xl shadow-[3px_3px_0_0_rgba(0,0,0,1)] flex items-center justify-center relative overflow-hidden flex-shrink-0`}
    >
      <div className="absolute inset-1 border-2 border-white/10 rounded-lg" />
      <div className="w-5 h-8 border-2 border-white/5 rounded-md flex items-center justify-center">
        <span className="text-[8px] text-white/10 font-black uppercase rotate-45">Scout</span>
      </div>
    </div>
  );
}

export default function CardView({
  card,
  selected = false,
  isScoutTarget = false,
  onClick,
  showBothValues = true,
  faceDown = false,
  small = false,
}: Props) {
  if (faceDown) return <CardBack small={small} />;

  const visible = visibleValue(card);
  const other = card.face === 'lo' ? card.hi : card.lo;
  const clickable = !!onClick;

  return (
    <div
      onClick={onClick}
      className={[
        'border-2 border-gray-900 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 select-none transition-all transform',
        small ? 'w-[50px] py-2 shadow-[3px_3px_0_0_rgba(0,0,0,1)]' : 'w-[54px] py-4 px-1 shadow-[4px_4px_0_0_rgba(0,0,0,1)]',
        clickable ? 'cursor-pointer hover:-translate-y-4 hover:shadow-[8px_8px_0_0_rgba(0,0,0,1)] active:scale-95' : '',
        selected ? 'ring-4 ring-white -translate-y-4 scale-110 z-10 shadow-xl' : '',
        isScoutTarget ? 'ring-4 ring-yellow-400 -translate-y-2' : '',
        colorFor(visible),
      ].join(' ')}
    >
      <span className={`${small ? 'text-2xl leading-tight' : 'text-2xl leading-none'} font-black tracking-tighter`}>
        {visible}
      </span>
      {showBothValues && (
        <span
          className={`opacity-70 font-mono font-bold leading-none w-full text-center ${
            small ? 'text-[10px] mt-1' : 'text-[11px] mt-2 border-t border-black/10 pt-1'
          }`}
        >
          {other}
        </span>
      )}
    </div>
  );
}

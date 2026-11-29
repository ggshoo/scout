import React, { useRef, useEffect } from 'react';
import { EventLogEntry } from 'shared';

interface Props {
  log: EventLogEntry[];
}

export default function MoveHistory({ log }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll inside the box only, so the page itself doesn't jump
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [log.length]);

  return (
    <div className="mt-8 bg-white/50 p-6 rounded-[2rem] border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
      <h3 className="label mb-3">Move History</h3>
      <div ref={boxRef} className="max-h-32 overflow-y-auto space-y-1 pr-1 text-sm">
        {log.length === 0 && (
          <p className="text-gray-400 font-bold uppercase text-xs italic tracking-widest">No moves yet</p>
        )}
        {log.map((entry) => (
          <p key={entry.seq} className="text-gray-700 font-medium">
            <span className="font-mono font-black text-gray-400 mr-2">#{entry.seq + 1}</span>
            {entry.description}
          </p>
        ))}
      </div>
    </div>
  );
}

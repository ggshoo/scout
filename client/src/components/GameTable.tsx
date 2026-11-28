import React, { useState, useCallback } from 'react';
import { GameState, RoomState, GameAction, HandCard, PlayerState } from 'shared';
import Hand from './Hand';
import TableShowView from './TableShowView';
import Scoreboard from './Scoreboard';
import MoveHistory from './MoveHistory';
import CardView, { CardBack, colorFor } from './CardView';

interface Props {
  gameState: GameState;
  roomState: RoomState;
  myPlayerId: string;
  onAction: (action: GameAction) => Promise<{ ok: boolean; error?: string }>;
  lastError: string | null;
  onClearError: () => void;
}

type UiMode =
  | 'idle'
  | 'selecting'         // choosing cards to show
  | 'scout_pending'     // chosen scout end (left/right), now picking insert position
  | 'scout_show_step1'  // choosing scout end for scout+show
  | 'scout_show_step2'; // choosing insertion pos for scout+show

export default function GameTable({
  gameState,
  roomState,
  myPlayerId,
  onAction,
  lastError,
  onClearError,
}: Props) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [uiMode, setUiMode] = useState<UiMode>('idle');
  const [pendingScoutEnd, setPendingScoutEnd] = useState<'left' | 'right' | null>(null);
  const pendingFace: 'lo' | 'hi' = 'lo';
  const [insertPos, setInsertPos] = useState<number | null>(null);
  const [scoutShowIndices, setScoutShowIndices] = useState<number[]>([]);

  const me = gameState.players[myPlayerId];
  const opponentId = gameState.playerOrder.find((id) => id !== myPlayerId) ?? '';
  const opponent = gameState.players[opponentId];
  const isMyTurn = gameState.currentTurnPlayerId === myPlayerId;
  const phase = gameState.phase;

  const reset = useCallback(() => {
    setSelectedIndices([]);
    setUiMode('idle');
    setPendingScoutEnd(null);
    setInsertPos(null);
    setScoutShowIndices([]);
  }, []);

  // ── Toggle card selection ────────────────────────────────────────────────
  const toggleCard = useCallback(
    (index: number) => {
      setSelectedIndices((prev) => {
        if (prev.includes(index)) {
          return prev.filter((i) => i !== index);
        }
        const next = [...prev, index].sort((a, b) => a - b);
        // Enforce contiguous selection
        const min = next[0];
        const max = next[next.length - 1];
        if (max - min + 1 !== next.length) return prev; // not contiguous
        return next;
      });
      setUiMode('selecting');
    },
    [],
  );

  // ── Show action ──────────────────────────────────────────────────────────
  const handleShow = async () => {
    if (selectedIndices.length === 0) return;
    const res = await onAction({ type: 'SHOW', indices: selectedIndices });
    if (res.ok) reset();
  };

  // ── Scout flow ───────────────────────────────────────────────────────────
  const startScoutLeft = () => {
    setSelectedIndices([]);
    setPendingScoutEnd('left');
    setUiMode('scout_pending');
  };

  const startScoutRight = () => {
    setSelectedIndices([]);
    setPendingScoutEnd('right');
    setUiMode('scout_pending');
  };

  const confirmInsert = async (pos: number, face: 'lo' | 'hi' = pendingFace) => {
    if (uiMode === 'scout_pending' && pendingScoutEnd) {
      const res = await onAction({
        type: 'SCOUT',
        end: pendingScoutEnd,
        insertAt: pos,
        face,
      });
      if (res.ok) reset();
    } else if (uiMode === 'scout_show_step2' && pendingScoutEnd) {
      // Execute scout+show
      const res = await onAction({
        type: 'SCOUT_AND_SHOW',
        scout: { end: pendingScoutEnd, insertAt: pos, face },
        show: { indices: scoutShowIndices },
      });
      if (res.ok) reset();
    }
  };

  // ── Scout+Show flow ──────────────────────────────────────────────────────
  const handleScoutAndShow = () => {
    if (selectedIndices.length === 0) {
      alert('Select cards to show first, then use Scout & Show.');
      return;
    }
    setScoutShowIndices(selectedIndices);
    setUiMode('scout_show_step1');
    setSelectedIndices([]);
  };

  const startScoutEndForScoutShow = (end: 'left' | 'right') => {
    setPendingScoutEnd(end);
    setUiMode('scout_show_step2');
  };

  // ── Orientation phase ────────────────────────────────────────────────────
  const handleFlip = async () => {
    await onAction({ type: 'FLIP_HAND' });
  };
  const handleReady = async () => {
    await onAction({ type: 'READY' });
  };

  // ── Next round / Game end ────────────────────────────────────────────────
  const handleNextRound = async () => {
    await onAction({ type: 'NEXT_ROUND' });
  };

  const isInInsertMode = uiMode === 'scout_pending' || uiMode === 'scout_show_step2';

  // ─── Render orientation phase ────────────────────────────────────────────
  if (phase === 'orientation') {
    return (
      <OrientationPhase
        me={me}
        opponent={opponent}
        roomState={roomState}
        myPlayerId={myPlayerId}
        onFlip={handleFlip}
        onReady={handleReady}
        lastError={lastError}
        onClearError={onClearError}
      />
    );
  }

  // ─── Render round / game end ─────────────────────────────────────────────
  if (phase === 'round_end' || phase === 'game_end') {
    return (
      <EndPhase
        gameState={gameState}
        myPlayerId={myPlayerId}
        phase={phase}
        onNextRound={handleNextRound}
      />
    );
  }

  // ─── Render playing phase ─────────────────────────────────────────────────
  const canShow = isMyTurn && selectedIndices.length > 0 && !gameState.currentPlayerHasScoutedThisTurn && uiMode !== 'scout_pending' && uiMode !== 'scout_show_step1' && uiMode !== 'scout_show_step2';
  // canScout: available whenever it's your turn and there's an active show
  const canScout = isMyTurn && !!gameState.tableShow && !isInInsertMode && uiMode !== 'scout_show_step1';
  const canScoutAndShow = isMyTurn && !!gameState.tableShow && me.scoutShowTokens > 0;

  const scoutEndForShow = uiMode === 'scout_show_step1';
  const onScoutLeft = scoutEndForShow ? () => startScoutEndForScoutShow('left') : startScoutLeft;
  const onScoutRight = scoutEndForShow ? () => startScoutEndForScoutShow('right') : startScoutRight;
  const scoutButtonsOn = (canScout || scoutEndForShow) && isMyTurn && !!gameState.tableShow;

  // The card being scouted (so we can show both of its faces)
  const show = gameState.tableShow;
  const scoutedCard =
    show && pendingScoutEnd ? (pendingScoutEnd === 'left' ? show.cards[0] : show.cards[show.cards.length - 1]) : null;

  const ownerName = show ? gameState.players[show.playedBy]?.name : undefined;

  return (
    <div className="space-y-6">
      {lastError && (
        <div className="flex items-center justify-between gap-4 bg-red-500 text-white font-black text-sm uppercase tracking-wide px-5 py-3 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)] pop-in">
          <span>{lastError}</span>
          <button onClick={onClearError} className="text-white/70 hover:text-white">✕</button>
        </div>
      )}

      <div className="panel p-5 sm:p-8">
        {/* Header: game state + match score */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full border-2 border-gray-900 bg-green-500 animate-pulse" />
              <h2 className="font-black text-2xl text-gray-900 uppercase tracking-tighter">Game State</h2>
            </div>
            <div className="text-sm font-black text-white bg-blue-600 px-4 py-1.5 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)] inline-block uppercase tracking-wider">
              Round {gameState.round} of 3
            </div>
          </div>
          <Scoreboard state={gameState} myPlayerId={myPlayerId} />
        </div>

        {/* Turn banner */}
        <div
          className={`p-5 rounded-[2rem] transition-all border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)] ${
            isMyTurn ? 'bg-green-400' : 'bg-gray-200 opacity-90'
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-2xl border-4 border-gray-900 flex items-center justify-center shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${
                isMyTurn ? 'bg-white text-green-600' : 'bg-gray-300 text-gray-500'
              }`}
            >
              {isMyTurn ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              )}
            </div>
            <div>
              <p className={`text-xl font-black uppercase tracking-tight ${isMyTurn ? 'text-gray-900' : 'text-gray-600'}`}>
                {isMyTurn ? 'Your Turn' : `${opponent?.name ?? 'Opponent'}'s Turn`}
              </p>
              <p className={`text-xs font-black uppercase tracking-widest ${isMyTurn ? 'text-green-900 opacity-60' : 'text-gray-500'}`}>
                {isMyTurn
                  ? gameState.currentPlayerHasScoutedThisTurn
                    ? 'Scouted: scout again or pass'
                    : 'Play a set or scout'
                  : 'Waiting'}
              </p>
            </div>
          </div>
        </div>

        {/* Active set */}
        <TableShowView show={show} ownerName={ownerName} pendingScoutEnd={pendingScoutEnd} />

        {/* Opponent hand */}
        <div className="mt-8">
          <h3 className="label mb-3">
            {opponent?.name ?? 'Opponent'}'s Hand
            <span className="ml-2 text-gray-400">({opponent?.hand.length ?? 0})</span>
          </h3>
          <div className="flex flex-wrap gap-2 mt-1 px-1">
            {(opponent?.hand ?? []).map((_, i) => (
              <CardBack key={i} small />
            ))}
          </div>
        </div>

        {/* My hand */}
        <div className="mt-8 bg-white/50 p-4 sm:p-6 rounded-[2rem] border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
          {isInInsertMode ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 justify-between items-center bg-yellow-400 p-4 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                <h3 className="font-black text-gray-900 uppercase tracking-tight">Scouting: choose where to insert</h3>
                <div className="text-[10px] font-black text-yellow-900 uppercase tracking-widest bg-white/30 px-3 py-1 rounded-full">
                  {insertPos === null ? 'Pick a slot' : 'Pick a side'}
                </div>
              </div>

              <Hand
                hand={me?.hand ?? []}
                selectedIndices={[]}
                onToggleCard={() => {}}
                isMyTurn={isMyTurn}
                phase={phase}
                insertMode
                insertPos={insertPos}
                onInsertConfirm={setInsertPos}
              />

              {insertPos !== null && scoutedCard ? (
                <div className="mt-4 p-6 bg-white border-4 border-gray-900 rounded-[2rem] shadow-[8px_8px_0_0_rgba(0,0,0,1)] pop-in">
                  <p className="font-black text-gray-900 uppercase tracking-tight mb-6 text-center text-lg italic">
                    Which side faces up?
                  </p>
                  <div className="flex justify-center gap-6 sm:gap-8">
                    {(['lo', 'hi'] as const).map((face) => {
                      const v = face === 'lo' ? scoutedCard.lo : scoutedCard.hi;
                      return (
                        <button
                          key={face}
                          onClick={() => confirmInsert(insertPos, face)}
                          className={`flex flex-col items-center p-6 sm:p-8 border-4 border-gray-900 rounded-[2rem] transition-all transform hover:scale-105 active:scale-95 shadow-[6px_6px_0_0_rgba(0,0,0,1)] ${colorFor(v)}`}
                        >
                          <span className="text-5xl font-black mb-2 tracking-tighter">{v}</span>
                          <span className="text-[11px] font-black uppercase tracking-widest bg-black/10 px-3 py-1 rounded-full">
                            {face === 'lo' ? 'Low side' : 'High side'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-center py-4 text-gray-400 font-bold uppercase tracking-widest text-sm animate-pulse">
                  Tap a blue slot to place the scouted card
                </p>
              )}

              <button
                onClick={reset}
                className="w-full text-gray-400 font-black uppercase tracking-widest text-xs hover:text-gray-900 transition-colors"
              >
                ✕ Cancel scout
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-3 justify-between items-center mb-2">
                <div className="flex items-center gap-4">
                  <h3 className="font-black text-gray-900 uppercase tracking-tight text-xl">Your Hand</h3>
                  <div className="flex gap-1.5 p-2 bg-black/5 rounded-2xl" title="Scout chips (spend one to scout)">
                    {Array.from({ length: me?.scoutTokens ?? 0 }).map((_, i) => (
                      <span key={i} className="text-yellow-500 drop-shadow-[1px_1px_0_rgba(0,0,0,1)] text-2xl leading-none">★</span>
                    ))}
                    {(me?.scoutTokens ?? 0) === 0 && (
                      <span className="text-[10px] font-black text-gray-400 uppercase px-2 py-1">No chips</span>
                    )}
                  </div>
                </div>
                {(uiMode === 'idle' || uiMode === 'selecting') && canScoutAndShow && (
                  <button
                    onClick={handleScoutAndShow}
                    className="btn-small bg-purple-600 hover:bg-purple-500 border-purple-900"
                    title={`Scout & Show tokens: ${me.scoutShowTokens}`}
                  >
                    Scout &amp; Show ⚡{me.scoutShowTokens}
                  </button>
                )}
              </div>

              {scoutEndForShow && (
                <div className="flex flex-wrap gap-2 justify-between items-center bg-yellow-400 p-4 my-4 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                  <h3 className="font-black text-gray-900 uppercase tracking-tight">Scout &amp; Show: pick a card to scout</h3>
                  <button onClick={reset} className="text-[10px] font-black text-yellow-900 uppercase tracking-widest bg-white/30 px-3 py-1 rounded-full">
                    Cancel
                  </button>
                </div>
              )}

              <Hand
                hand={me?.hand ?? []}
                selectedIndices={selectedIndices}
                onToggleCard={toggleCard}
                isMyTurn={isMyTurn && !scoutEndForShow}
                phase={phase}
              />

              {/* Actions */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleShow}
                  disabled={!canShow}
                  className={`flex-1 py-4 rounded-[1.5rem] font-black text-xl uppercase tracking-tighter text-white shadow-[0_6px_0_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-1 transition-all ${
                    canShow
                      ? 'bg-green-500 hover:bg-green-600 border-b-4 border-green-800'
                      : 'bg-gray-400 grayscale cursor-not-allowed opacity-50'
                  }`}
                >
                  Play Set{selectedIndices.length > 0 ? ` (${selectedIndices.length})` : ''}
                </button>
                <div className="flex-1 flex gap-3">
                  {(['left', 'right'] as const).map((end) => (
                    <button
                      key={end}
                      onClick={end === 'left' ? onScoutLeft : onScoutRight}
                      disabled={!scoutButtonsOn}
                      title={`Take the ${end}most card from the Active Set`}
                      className={`flex-1 py-4 rounded-[1.5rem] font-black text-sm uppercase tracking-widest text-white shadow-[0_4px_0_0_rgba(0,0,0,0.2)] active:shadow-none active:translate-y-1 transition-all ${
                        scoutButtonsOn
                          ? 'bg-indigo-600 hover:bg-indigo-700 border-b-4 border-indigo-900'
                          : 'bg-gray-400 grayscale cursor-not-allowed opacity-50'
                      }`}
                    >
                      {end === 'left' ? '← Scout' : 'Scout →'}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <MoveHistory log={gameState.eventLog} />
      </div>
    </div>
  );
}

// ─── Orientation Phase Sub-component ─────────────────────────────────────────

function OrientationPhase({
  me,
  opponent,
  roomState,
  myPlayerId,
  onFlip,
  onReady,
  lastError,
  onClearError,
}: {
  me: PlayerState | undefined;
  opponent: PlayerState | undefined;
  roomState: RoomState;
  myPlayerId: string;
  onFlip: () => void;
  onReady: () => void;
  lastError: string | null;
  onClearError: () => void;
}) {
  return (
    <div className="panel p-6 sm:p-10 text-center">
      <h2 className="text-3xl sm:text-4xl font-black text-gray-900 uppercase tracking-tighter italic mb-3">
        Pick Your Side
      </h2>
      <p className="text-xs font-black text-gray-400 uppercase tracking-widest max-w-md mx-auto mb-8">
        Flip your hand as many times as you like. You can't rearrange cards, so pick the way up that you like best.
      </p>

      {lastError && (
        <div className="mb-6 flex items-center justify-between gap-4 bg-red-500 text-white font-black text-sm uppercase tracking-wide px-5 py-3 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
          <span>{lastError}</span>
          <button onClick={onClearError}>✕</button>
        </div>
      )}

      <div className="bg-white/50 p-4 sm:p-6 rounded-[2rem] border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)] mb-8 text-left">
        <div className="flex items-center gap-3">
          <h3 className="font-black text-gray-900 uppercase tracking-tight text-xl">Your Hand</h3>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            {me?.hand.length ?? 0} cards{me?.hasFlipped ? ' · flipped' : ''}
          </span>
        </div>
        <div className="flex gap-2 pt-8 pb-4 overflow-x-auto px-2">
          {(me?.hand ?? []).map((card: HandCard, i: number) => (
            <CardView key={card.id} card={card} index={i} />
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
        <button
          onClick={onFlip}
          disabled={me?.isReady}
          className="btn-chunky flex-1 py-4 bg-orange-500 hover:bg-orange-400 border-orange-800 text-xl rounded-2xl"
        >
          Flip Hand
        </button>
        <button
          onClick={onReady}
          disabled={me?.isReady}
          className="btn-chunky flex-1 py-4 bg-green-500 hover:bg-green-400 border-green-800 text-xl rounded-2xl"
        >
          {me?.isReady ? 'Waiting…' : "I'm Ready"}
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mt-8">
        {roomState.players.map((p) => {
          const ready = p.id === myPlayerId ? me?.isReady : opponent?.isReady;
          return (
            <span
              key={p.id}
              className={`px-3 py-1 text-[11px] font-black rounded-xl border-2 border-gray-900 shadow-[2px_2px_0_0_rgba(0,0,0,1)] uppercase tracking-wider ${
                ready ? 'bg-green-500 text-white' : 'bg-white text-gray-500'
              }`}
            >
              {p.name}
              {p.id === myPlayerId ? ' (you)' : ''}: {ready ? 'Ready' : 'Not ready'}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ─── End Phase Sub-component ──────────────────────────────────────────────────

function EndPhase({
  gameState,
  myPlayerId,
  phase,
  onNextRound,
}: {
  gameState: GameState;
  myPlayerId: string;
  phase: 'round_end' | 'game_end';
  onNextRound: () => void;
}) {
  const lastRoundScores = gameState.roundScores[gameState.roundScores.length - 1] ?? {};
  const { players, playerOrder } = gameState;
  const ranked = [...playerOrder].sort((a, b) => players[b].totalScore - players[a].totalScore);

  const exitToMenu = () => {
    sessionStorage.removeItem('scout_roomId');
    sessionStorage.removeItem('scout_playerId');
    window.location.href = window.location.origin;
  };

  if (phase === 'game_end') {
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 backdrop-blur-md p-4 text-gray-900 overflow-y-auto">
        <div className="panel-lg p-8 sm:p-10 max-w-lg w-full text-center pop-in">
          <div className="text-7xl mb-6 drop-shadow-[4px_4px_0_rgba(0,0,0,0.2)]">🏆</div>
          <h2 className="text-5xl font-black mb-8 uppercase tracking-tighter italic">Champion!</h2>
          <div className="space-y-6 mb-10">
            {ranked.map((id, rank) => {
              const p = players[id];
              return (
                <div
                  key={id}
                  className={`p-6 sm:p-8 rounded-[2.5rem] border-4 border-gray-900 shadow-[6px_6px_0_0_rgba(0,0,0,1)] ${
                    rank === 0 ? 'bg-yellow-400' : 'bg-white'
                  }`}
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{rank === 0 ? '🥇' : '🥈'}</span>
                      <span className="text-2xl font-black uppercase tracking-tight">
                        {p.name}
                        {id === myPlayerId && <span className="text-sm align-middle ml-2">(you)</span>}
                      </span>
                    </div>
                    <span className="text-4xl font-mono font-black">
                      {p.totalScore} <span className="text-sm align-middle">PTS</span>
                    </span>
                  </div>
                  <div className="space-y-2 border-t-4 border-black/10 pt-4">
                    {gameState.roundScores.map((rs, i) => (
                      <div key={i} className="flex justify-between text-xs font-black uppercase tracking-widest text-gray-900/60">
                        <span>Round {i + 1}</span>
                        <span className="font-mono">{rs[id] >= 0 ? `+${rs[id]}` : rs[id]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <button
            onClick={exitToMenu}
            className="btn-chunky w-full py-6 bg-green-500 hover:bg-green-400 border-green-800 text-2xl rounded-[2rem]"
          >
            New Match
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4 text-gray-900 overflow-y-auto">
      <div className="panel-lg p-8 sm:p-10 max-w-md w-full text-center pop-in">
        <h2 className="text-3xl font-black mb-1 text-blue-600 uppercase tracking-tighter">
          Round {gameState.round} over!
        </h2>
        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8">Counting up the points…</p>
        <div className="space-y-4 mb-10">
          {playerOrder.map((id) => {
            const p = players[id];
            const roundScore = lastRoundScores[id] ?? 0;
            const isMe = id === myPlayerId;
            return (
              <div
                key={id}
                className={`p-5 rounded-2xl border-4 border-gray-900 shadow-[4px_4px_0_0_rgba(0,0,0,1)] ${
                  isMe ? 'bg-white ring-4 ring-blue-500/20' : 'bg-gray-100'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-black text-xl uppercase tracking-tight">
                    {p.name}
                    {isMe && <span className="text-blue-600 text-sm ml-2">(you)</span>}
                  </span>
                  <span className={`font-mono font-black text-2xl ${roundScore >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {roundScore >= 0 ? `+${roundScore}` : roundScore}
                  </span>
                </div>
                <div className="text-sm font-black text-gray-900 text-right mt-3 border-t border-dashed border-gray-300 pt-2 italic">
                  Total Score: {p.totalScore}
                </div>
              </div>
            );
          })}
        </div>
        {gameState.round < 3 && (
          <button
            onClick={onNextRound}
            className="btn-chunky w-full py-5 bg-blue-600 hover:bg-blue-500 border-blue-900 text-xl rounded-[2rem]"
          >
            Proceed to Round {gameState.round + 1}
          </button>
        )}
      </div>
    </div>
  );
}

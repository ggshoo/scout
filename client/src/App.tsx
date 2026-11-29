import React from 'react';
import { useSocket } from './hooks/useSocket';
import Lobby from './components/Lobby';
import WaitingRoom from './components/WaitingRoom';
import GameTable from './components/GameTable';
import Shell from './components/Shell';

export default function App() {
  const {
    connected,
    roomState,
    gameState,
    myPlayerId,
    lastError,
    createRoom,
    joinRoom,
    sendAction,
    clearError,
  } = useSocket();

  // Pre-fill join code from URL param
  const urlCode = new URLSearchParams(window.location.search).get('code') ?? undefined;

  // No room yet → Lobby
  if (!roomState) {
    return (
      <Shell>
        <Lobby
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          connected={connected}
          prefillCode={urlCode}
        />
      </Shell>
    );
  }

  // In room, waiting for second player
  if (roomState.players.length < 2 && (!gameState || gameState.phase === 'lobby')) {
    return (
      <Shell joinCode={roomState.joinCode}>
        <WaitingRoom roomState={roomState} myPlayerId={myPlayerId ?? ''} />
      </Shell>
    );
  }

  // Game in progress
  if (gameState && myPlayerId) {
    return (
      <Shell joinCode={roomState.joinCode}>
        <GameTable
          gameState={gameState}
          roomState={roomState}
          myPlayerId={myPlayerId}
          onAction={sendAction}
          lastError={lastError}
          onClearError={clearError}
        />
      </Shell>
    );
  }

  // Fallback: waiting for game to start after second player joined
  return (
    <Shell joinCode={roomState.joinCode}>
      <WaitingRoom roomState={roomState} myPlayerId={myPlayerId ?? ''} />
    </Shell>
  );
}

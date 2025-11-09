import React from "react";
import GameItem from "./GameItem";

export default function GameList({
  games,
  onDelete,
  onAdd,
  onToggleFavorite,
  onShowDetails,
  isUserList = false,
}) {
  // 🧩 Safety: ensure 'games' is always a valid array
  if (!Array.isArray(games) || games.length === 0) {
    return <p className="empty"> 🕹️ No games to display yet. Try adding one!</p>;
  }

  return (
    <div className="game-list">
      {games.map((game) => (
        <GameItem
          key={game.id}
          game={game}
          onAdd={onAdd}
          isUserList={isUserList}
          onDelete={onDelete ? () => onDelete(game.id) : null}
          onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(game.id) : null}
          onShowDetails={onShowDetails ? () => onShowDetails(game) : null}
        />
      ))}
    </div>
  );
}

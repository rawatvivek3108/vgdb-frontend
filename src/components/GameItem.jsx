import React, { useState } from "react";

export default function GameItem({ game, onDelete, onAdd, onToggleFavorite, onShowDetails, isUserList = false }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = (e) => {
    e.stopPropagation();
    // Trigger fade-out animation
    setIsDeleting(true);

    // Wait for animation to complete (matches CSS 0.3s duration)
    setTimeout(() => {
      onDelete?.();
    }, 300);
  };

  const handleAdd = () => {
    onAdd?.(game);
  };

  return (
    <div 
    className={`game-card ${isDeleting ? "fade-out" : ""} ${isUserList ? "user-card" : ""}`}
    onClick={() => {
      if (!isUserList && onAdd) {
        onAdd(game);
      } else if (onShowDetails) {
        onShowDetails(game);
      }
    }}
    style={{cursor:"pointer"}}
    >
      
    {isUserList ? (
      // User-added game item
      <>
      <span className="game-name" title={game.name}> {game.name}</span>

{/*Favorite Button*/}
<div className="actions">
      <button 
      className={`fav-btn ${game.favorite ? "active" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        onToggleFavorite?.(game.id);
      }}
      aria-label={`Toggle favorite for ${game.name}`}>
        {game.favorite ? "⭐" : "☆"}
      </button>

      {/*Delete Button*/}

      <button className="delete-btn"
      onClick={handleDelete}
      aria-label={`Delete ${game.name}`}>
        ❌
      </button>
      </div>
      </>
    ): (
      <>
      <img src = {game.background_image}
      alt = {game.name}
      className="game-image"/>
      <h3 className="game-name">{game.name}</h3>
      <p>⭐ {game.rating}</p>
      </>
    )}
    </div>
  );
}

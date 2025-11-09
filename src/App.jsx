import React, { useEffect, useState } from "react";
import GameInput from "./components/GameInput";
import GameList from "./components/GameList";
import "./App.css";
import GameModal from "./components/GameModal";
import {Toaster, toast} from "react-hot-toast";
import {
  fetchGames,
  getBackendMessage,
  getUserGames,
  addGameToBackend,
  updateGameOnBackend,
  deleteGameFromBackend,
} from "./api";

const STORAGE_KEY = "vgdb_games_v1";

export default function App() {
  const [popularGames, setPopularGames] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [sortOption, setSortOption] = useState("name-asc");
  const [backendMessage, setBackendMessage] = useState("");
  const [filterOption, setFilterOption] = useState("all");
  const [userGames, setUserGames] = useState([]);

  const handleSortChange = (e) => setSortOption(e.target.value);
  const handleFilterChange = (e) => setFilterOption(e.target.value);
  const resetFilters = () => {
    setSortOption("name-asc");
    setFilterOption("all");
  };

  // Helper function to apply sorting and filtering
  function getFilteredAndSortedGames(games, sort, filter) {
    if (!Array.isArray(games)) {
      console.warn("⚠️ getFilteredAndSortedGames expected an array, but got:", games);
      return [];
    }

    let processed = [...games];

    if (filter === "favorites") processed = processed.filter((g) => g.favorite);
    if (filter === "non-favorites") processed = processed.filter((g) => !g.favorite);

    if (sort === "name-asc") {
      processed.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "name-desc") {
      processed.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === "fav-first") {
      processed.sort((a, b) =>
        b.favorite === a.favorite ? 0 : b.favorite ? 1 : -1
      );
    }

    return processed;
  }

  // Toggle favorite
  const toggleFavorite = async (id) => {
    const current = userGames.find((g) => g.id === id);
    if (!current) return;

    const updated = { ...current, favorite: !current.favorite };
    setUserGames((prev) =>
      prev.map((g) => (g.id === id ? updated : g))
    );

    const res = await updateGameOnBackend(id, { favorite: updated.favorite });
    if (!res) {
      setUserGames((prev) =>
        prev.map((g) => (g.id === id ? current : g))
      );
      toast.error("❌ Failed to update favorite");
    } else {
      setUserGames((prev) =>
        prev.map((g) => (g.id === id ? res : g))
      );
      toast(res.favorite ? "⭐ Marked as favorite" : "💔 Removed from favorites");
    }
  };

  // Fetch popular games
  useEffect(() => {
    async function loadPopularGames() {
      const results = await fetchGames();
      setPopularGames(results);
    }
    loadPopularGames();
  }, []);

  // Load user games
  useEffect(() => {
    async function loadUserGames() {
      const list = await getUserGames();
      setUserGames(Array.isArray(list) ? list : []);
    }
    loadUserGames();
  }, []);

  // Load backend message
  useEffect(() => {
    async function fetchMessage() {
      const data = await getBackendMessage();
      console.log("Backend fetch result:", data);
      if (data) setBackendMessage(data.message);
    }
    fetchMessage();
  }, []);

  // Add game
  const addGame = async (name) => {
    if (!name || !name.trim()) return;

    const newGame = { name: name.trim(), favorite: false };
    setUserGames((prev) => [...prev, newGame]);

    const saved = await addGameToBackend(newGame);
    if (saved) {
      setUserGames((prev) =>
        prev.map((g) => (g.name === newGame.name ? saved : g))
      );
      toast.success(`🎮 "${saved.name}" added!`);
    } else {
      setUserGames((prev) => prev.filter((g) => g.name !== newGame.name));
      console.error("Failed to save game to backend");
    }
  };

  // Delete game
  const deleteGame = async (id) => {
    const prev = userGames;
    setUserGames((p) => p.filter((g) => g.id !== id));
    const ok = await deleteGameFromBackend(id);
    if (!ok) {
      setUserGames(prev);
      toast.error("Failed to delete game on backend");
    } else {
      toast("🗑️ Game deleted");
    }
  };

  // Add from popular
  const addFromPopular = async (game) => {
    if (userGames.some((g) => g.id === game.id)) return;

    //Create a simplified version for backend
    const newGame = {name: game.name, favorite: false};

    //Add optimistically to UI
    setUserGames((prev) => [...prev, newGame]);

    //Save to backend so it gets a UUID
    const saved = await addGameToBackend(newGame);

    if (saved) {
      //Replace the local version with the backend-saved one (with proper ID)
      setUserGames((prev) => 
      prev.map((g) => (g.name === game.name ? saved : g))
    );
    toast.success(`🎮 "${saved.name}" added!`)
    } else {
      setUserGames((prev) => prev.filter((g) => g.name !== game.name));
      toast.error("❌ Failed to save game from API suggestion")
    }
  };

  const openGameDetails = (game) => setSelectedGame(game);
  const closeGameDetails = () => setSelectedGame(null);

  const handleSearchInput = (value) => setSearchQuery(value);

  useEffect(() => {
    if (!searchQuery || !searchQuery.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const results = await fetchGames(searchQuery.trim());
        setSearchResults(results || []);
        setIsSearching(true);
      } catch (err) {
        console.error("Search failed", err);
        setSearchResults([]);
        setIsSearching(true);
      } finally {
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="app">
      {/* Toast notification continer */}
      <Toaster position = "bottom-right" reverseOrder = {false} />
      <h1>🎮 My Game List</h1>

      <p className="count-text">
        {userGames.length > 0
          ? `Total Games: ${userGames.length}`
          : "No games added yet."}
      </p>

      <p className="backend-status" style={{ fontSize: "0.9rem", opacity: 0.8 }}>
        {backendMessage
          ? `Backend says: ${backendMessage}`
          : "Connecting to backend..."}
      </p>

      <GameInput onAddGame={addGame} onSearch={handleSearchInput} />

      <div className="controls">
        <button
          className="clear-btn"
          onClick={() => setUserGames([])}
          disabled={userGames.length === 0}
        >
          Clear All
        </button>
      </div>

      <h2>{isSearching ? "🔎 Search Results" : "🔥 Popular Games"}</h2>

      {isLoading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p>Loading games...</p>
        </div>
      ) : isSearching && searchResults.length === 0 ? (
        <p className="empty">No results found for "{searchQuery}".</p>
      ) : (
        <GameList
          games={isSearching ? searchResults : popularGames}
          onAdd={addFromPopular}
          onShowDetails={openGameDetails}
        />
      )}

      <h2>🕹️ Your Added Games</h2>

      <div className="sort-filter-controls">
        <select value={sortOption} onChange={handleSortChange}>
          <option value="name-asc">Sort: A-Z</option>
          <option value="name-desc">Sort: Z-A</option>
          <option value="fav-first">Sort: Favorites First</option>
        </select>

        <select value={filterOption} onChange={handleFilterChange}>
          <option value="all">Show: All</option>
          <option value="favorites">Show: Favorites</option>
          <option value="non-favorites">Show: Non-Favorites</option>
        </select>

        <button className="reset-btn" onClick={resetFilters}>
          Reset Filters
        </button>
      </div>

      <GameList
        games={getFilteredAndSortedGames(userGames || [], sortOption, filterOption)}
        onDelete={deleteGame}
        onToggleFavorite={toggleFavorite}
        onShowDetails={openGameDetails}
        isUserList
      />

      {selectedGame && (
        <GameModal game={selectedGame} onClose={closeGameDetails} />
      )}
    </div>
  );
}

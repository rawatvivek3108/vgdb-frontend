const API_KEY = import.meta.env.VITE_RAWG_API_KEY;
const BASE_URL = "https://api.rawg.io/api";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
console.log("Using backend:", BACKEND_URL)

// ==== Fetch games from RAWG API ====//
export async function fetchGames(query = "") {
  try {
    const url = query
      ? `${BASE_URL}/games?key=${API_KEY}&search=${encodeURIComponent(query)}`
      : `${BASE_URL}/games?key=${API_KEY}&ordering=-rating&page_size=10`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data.results || [];
  } catch (error) {
    console.error("Error fetching games:", error);
    return [];
  }
}

// ==== Fetch message from the backend ====//
export async function getBackendMessage() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/message`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    console.log("Backend response:", data); 
    return data;
  } catch (error) {
    console.error("Error fetching from backend", error);
  }
}

// === USER GAMES API ===//
export async function getUserGames() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/games`);
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("Error getUSerGames:", err);
    return [];
  }
}

//Add a new game
export async function addGameToBackend(game) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/games`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(game),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    console.log("✅ Added game:", data); // <-- helpful debug log
    return data;
  } catch (err) {
    console.error("❌ Error addGameToBackend:", err);
    return null;
  }
}

//Update (toggle favorite)
export async function updateGameOnBackend(id, updates) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/games/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    console.log(`✅ Updated game (${id}):`, data); // <-- log success
    return data;
  } catch (err) {
    console.error("❌ Error updateGameOnBackend:", err);
    return null;
  }
}

//Delete game
export async function deleteGameFromBackend(id) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/games/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return res.status === 204;
  } catch (err) {
    console.error("Error deleteGameFromBackend:", err);
    return false;
  }
}
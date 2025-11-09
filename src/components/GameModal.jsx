import React, {useEffect, userState, useState} from "react";

export default function GameModal({game, onClose}) {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!game) return;

        async function fetchGameDetails() {
            setLoading(true);
            try {
                const res = await fetch(
               `https://api.rawg.io/api/games/${game.id}?key=${import.meta.env.VITE_RAWG_API_KEY}`
                );
                const data = await res.json();
                setDetails(data);
            } catch (err) {
                console.error("Failed to fetch game details", err);
            } finally {
                setLoading(false);
            }
        }

        fetchGameDetails();
    }, [game]);

    if (!game) return null;

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>
                    ✖
                </button>

                {loading ? (
                    <p className="loading">Loading game details...</p>
                ) : details? (
                    <>
                    <h2>{details.name}
                        </h2>
                        <img 
                        src = {details.background_image}
                        alt={details.name}
                        className="modal-image"/>

                        <p><strong>Released: </strong> {details.released || "N/A"}</p>

                        <p><strong>Rating:</strong> {details.rating || "N/A"}
                        </p>

                        <p className="description">
                            {details.description_raw ? details.description_raw.slice(0, 400) + "..." : "No description available."}
                        </p>
                        </>
                ): (
                    <p className="error">Failed to load game details.</p>
                )}
            </div>
        </div>
    );
}
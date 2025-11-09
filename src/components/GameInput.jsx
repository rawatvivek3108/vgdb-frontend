import React, {useState} from "react";

export default function GameInput({onAddGame, onSearch}) {
    const [query, setQuery] = useState("");
    const handleSubmit = (e) => {
        e.preventDefault ();
    if (!query.trim()) return;
    onAddGame(query);
    setQuery("");
};

const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearch?.(value);
}

    return (
        <form className = "input-section" onSubmit={handleSubmit}>
            <input 
            type = "text"
            placeholder = "Search or add a game..."
            value = {query}
            onChange = {handleChange}
            aria-label="Game Name"
            />
            <button type="submit">Add</button>
        </form>
    );

}
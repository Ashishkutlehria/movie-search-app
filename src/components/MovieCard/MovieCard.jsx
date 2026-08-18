import React from "react";
import "./MovieCard.css";

const MovieCard = ({
  movie,
  darkMode,
  isFavorite,
  onToggleFavorite,
  onCardClick,
  activeTab,
  onToggleWatched,
  onRemoveFromWatchlist,
}) => {
  return (
    <div
      onClick={() => onCardClick(movie.imdbID)}
      className={`movie-card ${darkMode ? "movie-card-dark" : ""} ${
        activeTab === "watchlist" && movie.watched ? "watched" : ""
      }`}
    >
      <img
        src={
          movie.Poster !== "N/A"
            ? movie.Poster
            : `https://via.placeholder.com/300x400?text=No+Poster&${
                darkMode ? "bg-gray-700&fg=white" : "bg-gray-200"
              }`
        }
        alt={movie.Title}
        className="movie-card-poster"
      />
      <div className="movie-card-content">
        <h2 className="movie-card-title">{movie.Title}</h2>
        <p className="movie-card-text">
          <strong>Year:</strong> {movie.Year}
        </p>
        {movie.Type && (
          <p className="movie-card-text">
            <strong>Type:</strong> {movie.Type}
          </p>
        )}
        {movie.imdbRating && (
          <p className="movie-card-text">
            <strong>IMDB Rating:</strong> {movie.imdbRating}
          </p>
        )}

        <div
          className="movie-card-favorite"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(movie);
          }}
        >
          {isFavorite ? (
            <span className="text-red-500">❤️</span>
          ) : (
            <span>🤍</span>
          )}
        </div>

        {activeTab === "watchlist" && (
          <div className="movie-card-actions">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleWatched(movie.imdbID);
              }}
              className={`movie-card-action-btn ${
                movie.watched ? "watched-btn" : ""
              }`}
            >
              {movie.watched ? "✓ Watched" : "Mark as Watched"}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveFromWatchlist(movie.imdbID);
              }}
              className="movie-card-action-btn remove-btn"
            >
              Remove
            </button>
          </div>
        )}
        {activeTab === "watchlist" && movie.addedDate && (
          <p className="movie-card-added-date">
            Added: {new Date(movie.addedDate).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  );
};

export default MovieCard;
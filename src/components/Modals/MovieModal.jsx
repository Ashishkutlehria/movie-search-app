const MovieModal = ({
  movie,
  onClose,
  darkMode,
  toggleFavorite,
  favorites,
  addToWatchlist,
  watchlist,
  toggleWatchedStatus
}) => {
  const isInWatchlist = watchlist.some(item => item.imdbID === movie.imdbID);
  const isWatched = isInWatchlist && watchlist.find(item => item.imdbID === movie.imdbID).watched;

  return (
    <div className={`modal-overlay ${darkMode ? 'dark' : ''}`}>
      <div className={`modal-content ${darkMode ? 'dark' : ''}`}>
        <button
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close modal"
        >
          ✕
        </button>
        
        <div className="modal-grid">
          <div className="modal-poster-section">
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : `https://via.placeholder.com/300x450?text=No+Poster&${
                      darkMode ? "bg-gray-700&fg=white" : "bg-gray-200"
                    }`
              }
              alt={movie.Title}
              className="modal-poster"
            />
            
            <div className="modal-actions">
              <button
                onClick={() => toggleFavorite(movie)}
                className={`action-btn ${favorites.some(fav => fav.imdbID === movie.imdbID) ? 'favorite active' : 'favorite'}`}
              >
                {favorites.some(fav => fav.imdbID === movie.imdbID) ? (
                  <>
                    <span className="icon">❤️</span> Saved to Favorites
                  </>
                ) : (
                  <>
                    <span className="icon">🤍</span> Add to Favorites
                  </>
                )}
              </button>
              
              <button
                onClick={() => {
                  if (isInWatchlist) {
                    toggleWatchedStatus(movie.imdbID);
                  } else {
                    addToWatchlist(movie);
                  }
                }}
                className={`action-btn ${isInWatchlist ? (isWatched ? 'watched active' : 'watchlist active') : 'watchlist'}`}
              >
                {isInWatchlist ? (
                  isWatched ? (
                    <>
                      <span className="icon">✓</span> Watched
                    </>
                  ) : (
                    <>
                      <span className="icon">✓</span> In Watchlist
                    </>
                  )
                ) : (
                  <>
                    <span className="icon">+</span> Add to Watchlist
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="modal-details">
            <h2 className="modal-title">{movie.Title}</h2>
            
            <div className="meta-tags">
              <span className="meta-tag">{movie.Year}</span>
              {movie.Runtime && <span className="meta-tag">{movie.Runtime}</span>}
              {movie.Genre && <span className="meta-tag">{movie.Genre.split(',')[0]}</span>}
              {movie.imdbRating && (
                <span className="meta-tag rating">
                  <span className="icon">★</span> {movie.imdbRating}/10
                </span>
              )}
              {movie.Rated && <span className="meta-tag">{movie.Rated}</span>}
            </div>
            
            {movie.Plot && <p className="modal-plot">{movie.Plot}</p>}
            
            <div className="detail-grid">
              {movie.Director && (
                <div className="detail-item">
                  <span className="detail-label">Director:</span>
                  <span className="detail-value">{movie.Director}</span>
                </div>
              )}
              
              {movie.Actors && (
                <div className="detail-item">
                  <span className="detail-label">Cast:</span>
                  <span className="detail-value">{movie.Actors}</span>
                </div>
              )}
              
              {movie.Writer && (
                <div className="detail-item">
                  <span className="detail-label">Writer:</span>
                  <span className="detail-value">{movie.Writer}</span>
                </div>
              )}
              
              {movie.Language && (
                <div className="detail-item">
                  <span className="detail-label">Language:</span>
                  <span className="detail-value">{movie.Language}</span>
                </div>
              )}
              
              {movie.Country && (
                <div className="detail-item">
                  <span className="detail-label">Country:</span>
                  <span className="detail-value">{movie.Country}</span>
                </div>
              )}
              
              {movie.Awards && movie.Awards !== "N/A" && (
                <div className="detail-item">
                  <span className="detail-label">Awards:</span>
                  <span className="detail-value">{movie.Awards}</span>
                </div>
              )}
              
              {movie.BoxOffice && movie.BoxOffice !== "N/A" && (
                <div className="detail-item">
                  <span className="detail-label">Box Office:</span>
                  <span className="detail-value">{movie.BoxOffice}</span>
                </div>
              )}
              
              {movie.Production && (
                <div className="detail-item">
                  <span className="detail-label">Production:</span>
                  <span className="detail-value">{movie.Production}</span>
                </div>
              )}
              
              {movie.Website && movie.Website !== "N/A" && (
                <div className="detail-item">
                  <span className="detail-label">Website:</span>
                  <a 
                    href={movie.Website.startsWith('http') ? movie.Website : `https://${movie.Website}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="detail-value link"
                  >
                    {movie.Website}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieModal;
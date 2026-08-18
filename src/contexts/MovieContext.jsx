import { createContext, useState, useEffect } from "react";
import { loadFromLocalStorage, saveToLocalStorage } from "../helpers/utils/localStorage";

export const MovieContext = createContext();

export const MovieProvider = ({ children }) => {
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState(() => 
    loadFromLocalStorage("favorites", [])
  );
  const [watchlist, setWatchlist] = useState(() => 
    loadFromLocalStorage("watchlist", [])
  );
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [error, setError] = useState("");
  const [totalResults, setTotalResults] = useState(0);

  useEffect(() => {
    saveToLocalStorage("favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    saveToLocalStorage("watchlist", watchlist);
  }, [watchlist]);

  const toggleFavorite = (movie) => {
    const isFavorite = favorites.some((fav) => fav.imdbID === movie.imdbID);
    setFavorites(isFavorite
      ? favorites.filter((fav) => fav.imdbID !== movie.imdbID)
      : [...favorites, movie]
    );
  };

  const addToWatchlist = (movie) => {
    if (!watchlist.some((item) => item.imdbID === movie.imdbID)) {
      setWatchlist([
        ...watchlist,
        { ...movie, watched: false, addedDate: new Date().toISOString() },
      ]);
    }
  };

  const toggleWatchedStatus = (imdbID) => {
    setWatchlist(
      watchlist.map((item) =>
        item.imdbID === imdbID ? { ...item, watched: !item.watched } : item
      )
    );
  };

  const removeFromWatchlist = (imdbID) => {
    setWatchlist(watchlist.filter((item) => item.imdbID !== imdbID));
  };

  return (
    <MovieContext.Provider
      value={{
        movies,
        setMovies,
        favorites,
        watchlist,
        selectedMovie,
        setSelectedMovie,
        error,
        setError,
        totalResults,
        setTotalResults,
        toggleFavorite,
        addToWatchlist,
        toggleWatchedStatus,
        removeFromWatchlist,
      }}
    >
      {children}
    </MovieContext.Provider>
  );
};
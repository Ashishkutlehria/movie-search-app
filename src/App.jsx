import React, { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import MovieModal from "./components/Modals/MovieModal";
import MovieSkeleton from "./components/Modals/MovieSkeleton";
import "./index.css";

const API_KEY = "39d58410";

function App() {
  const [movieName, setMovieName] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [totalResults, setTotalResults] = useState(0);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // New state variables for additional features
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isNewSearch, setIsNewSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [watchlistNotification, setWatchlistNotification] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem("watchlist");
    return saved ? JSON.parse(saved) : [];
  });
  const [filters, setFilters] = useState({
    year: "",
    type: "",
    rating: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState("search"); // 'search', 'favorites', 'watchlist'

  const [ref, inView] = useInView({
    threshold: 0.1,
    triggerOnce: false,
  });

  // Initialize speech recognition
  const initializeSpeechRecognition = useCallback(() => {
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      setError("Voice search not supported in your browser");
      return null;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    return recognition;
  }, []);

  const handleSearch = async (searchTerm = movieName) => {
    if (!searchTerm.trim()) {
      setError("Please enter a movie name.");
      setMovies([]);
      return;
    }

    setIsLoading(true);
    setIsNewSearch(true);
    try {
      let url = `https://www.omdbapi.com/?s=${searchTerm}&apikey=${API_KEY}`;
      if (filters.year) url += `&y=${filters.year}`;
      if (filters.type) url += `&type=${filters.type}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.Response === "True") {
        setMovies(data.Search);
        setTotalResults(parseInt(data.totalResults));
        setError("");
      } else {
        setMovies([]);
        setError(data.Error || "Movie not found!");
      }
    } catch (err) {
      setError("Failed to fetch movie.");
    } finally {
      setIsLoading(false);
      setIsNewSearch(false);
    }
  };

  // Handle voice search
  const startListening = useCallback(() => {
    if (!speechSupported) {
      setError("Voice search is not supported in your browser");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true; // Keep listening even after result
    recognition.interimResults = true; // Get interim results
    recognition.lang = "en-US";

    setIsListening(true);
    setError("");
    setInterimTranscript("");

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      setInterimTranscript(interim);
      if (final) {
        setMovieName(final);
        recognition.stop(); // Stop after getting final result
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== "no-speech") {
        setError(`Voice recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (interimTranscript) {
        setMovieName(interimTranscript);
        handleSearch(interimTranscript);
      }
    };

    // Automatically stop after 2 seconds of silence
    recognition.onspeechend = () => {
      setTimeout(() => {
        if (isListening) {
          recognition.stop();
        }
      }, 2000);
    };

    recognition.start();
  }, [speechSupported, handleSearch]);

  useEffect(() => {
    setSpeechSupported(
      "webkitSpeechRecognition" in window || "SpeechRecognition" in window
    );
  }, []);

  // Theme handling
  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (!localStorage.getItem("theme")) {
        setDarkMode(mediaQuery.matches);
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Save favorites and watchlist to localStorage
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
  }, [favorites, watchlist]);

  // Load more movies for infinite scroll
  const loadMoreMovies = async () => {
    if (
      isLoading ||
      isLoadingMore ||
      isNewSearch ||
      movies.length >= totalResults
    )
      return;

    setIsLoadingMore(true);
    try {
      const nextPage = Math.ceil(movies.length / 10) + 1;
      let url = `https://www.omdbapi.com/?s=${movieName}&page=${nextPage}&apikey=${API_KEY}`;
      if (filters.year) url += `&y=${filters.year}`;
      if (filters.type) url += `&type=${filters.type}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.Response === "True") {
        setMovies((prev) => [...prev, ...data.Search]);
      }
    } catch (err) {
      console.error("Error loading more movies:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Infinite scroll effect
  useEffect(() => {
    if (
      inView &&
      movies.length > 0 &&
      !isLoading &&
      !isLoadingMore &&
      !isNewSearch &&
      movies.length < totalResults
    ) {
      loadMoreMovies();
    }
  }, [inView]);

  const fetchMovieDetails = async (imdbID) => {
    setIsModalLoading(true);
    try {
      const res = await fetch(
        `https://www.omdbapi.com/?i=${imdbID}&apikey=${API_KEY}`
      );
      const data = await res.json();
      if (data.Response === "True") {
        setSelectedMovie(data);
        setIsModalOpen(true);
      }
    } catch (err) {
      setError("Failed to fetch movie details.");
    } finally {
      setIsModalLoading(false);
    }
  };

  // Toggle favorite status
  const toggleFavorite = (movie) => {
    const isFavorite = favorites.some((fav) => fav.imdbID === movie.imdbID);
    if (isFavorite) {
      setFavorites(favorites.filter((fav) => fav.imdbID !== movie.imdbID));
    } else {
      setFavorites([...favorites, movie]);
    }
  };

  // Add to watchlist
  const addToWatchlist = (movie) => {
    if (!watchlist.some((item) => item.imdbID === movie.imdbID)) {
      const newWatchlist = [
        ...watchlist,
        { ...movie, watched: false, addedDate: new Date().toISOString() },
      ];
      setWatchlist(newWatchlist);
      setWatchlistNotification(`"${movie.Title}" added to watchlist`);
      setTimeout(() => setWatchlistNotification(null), 3000);
    }
  };

  // Mark as watched/unwatched
  const toggleWatchedStatus = (imdbID) => {
    setWatchlist(
      watchlist.map((item) =>
        item.imdbID === imdbID ? { ...item, watched: !item.watched } : item
      )
    );
  };

  // Remove from watchlist
  const removeFromWatchlist = (imdbID) => {
    setWatchlist(watchlist.filter((item) => item.imdbID !== imdbID));
  };

  // Handle keyboard events
  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  // Apply filters
  const applyFilters = () => {
    setShowFilters(false);
    if (movieName.trim()) {
      handleSearch();
    }
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      year: "",
      type: "",
      rating: "",
    });
  };

  // Calculate if we should show pagination skeletons
  const showPaginationSkeletons = isLoadingMore && movies.length < totalResults;

  // Get current tab content
  const getCurrentTabContent = () => {
    switch (activeTab) {
      case "favorites":
        return favorites;
      case "watchlist":
        return watchlist;
      default:
        return movies;
    }
  };

  return (
    <div className={`App ${darkMode ? "dark" : "light"}`}>
      {watchlistNotification && (
        <div className={`notification success`}>{watchlistNotification}</div>
      )}
  
      {isModalLoading && (
        <div className="modal-loader">
          <div className="loader-content">
            <div className="loader-dots">
              <div className="loader-dot"></div>
              <div className="loader-dot"></div>
              <div className="loader-dot"></div>
            </div>
            <p>Loading movie details...</p>
          </div>
        </div>
      )}
  
      {/* Fixed Header Section */}
      <div className="fixed-header">
        <div className="container">
          <div className="header">
            <h1>🎬 Movie Search</h1>
            <div className="flex gap-2">
              <button
                onClick={() => setDarkMode((prev) => !prev)}
                className={`theme-toggle-btn ${darkMode ? "dark" : "light"}`}
                aria-label={
                  darkMode ? "Switch to light mode" : "Switch to dark mode"
                }
              >
                {darkMode ? "🌞 Light Mode" : "🌙 Dark Mode"}
              </button>
            </div>
          </div>
  
          {/* Tabs */}
          <div className="tabs">
            <button
              onClick={() => setActiveTab("search")}
              className={`tab ${activeTab === "search" ? "active" : ""}`}
            >
              Search
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              className={`tab ${activeTab === "favorites" ? "active" : ""}`}
            >
              Favorites <span className="tab-count">{favorites.length}</span>
            </button>
            <button
              onClick={() => setActiveTab("watchlist")}
              className={`tab ${activeTab === "watchlist" ? "active" : ""}`}
            >
              Watchlist <span className="tab-count">{watchlist.length}</span>
            </button>
          </div>
  
          {activeTab === "search" && (
            <>
              <div className="search-container">
                <div className="search-row">
                  <div className="search-input">
                    <input
                      type="text"
                      placeholder={
                        isListening ? "Listening..." : "Search a movie..."
                      }
                      value={
                        isListening
                          ? interimTranscript || "Listening..."
                          : movieName
                      }
                      onChange={(e) => !isListening && setMovieName(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={isListening}
                    />
                    {speechSupported && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          isListening
                            ? initializeSpeechRecognition().stop()
                            : startListening();
                        }}
                        className={`voice-btn ${isListening ? "listening" : ""}`}
                        aria-label={
                          isListening ? "Stop listening" : "Start voice search"
                        }
                      >
                        {isListening ? "🎙️" : "🎤"}
                      </button>
                    )}
                  </div>
  
                  <button
                    onClick={() => handleSearch()}
                    className="search-btn"
                  >
                    Search
                  </button>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="filter-btn"
                  >
                    {showFilters ? "Hide Filters" : "Show Filters"}
                  </button>
                </div>
              </div>
  
              {showFilters && (
                <div className="filters">
                  <div className="filter-grid">
                    <div className="filter-group">
                      <label>Year</label>
                      <input
                        type="text"
                        placeholder="e.g. 2020"
                        value={filters.year}
                        onChange={(e) =>
                          setFilters({ ...filters, year: e.target.value })
                        }
                      />
                    </div>
                    <div className="filter-group">
                      <label>Type</label>
                      <select
                        value={filters.type}
                        onChange={(e) =>
                          setFilters({ ...filters, type: e.target.value })
                        }
                      >
                        <option value="">All</option>
                        <option value="movie">Movie</option>
                        <option value="series">Series</option>
                        <option value="episode">Episode</option>
                      </select>
                    </div>
                    <div className="filter-group">
                      <label>Min Rating</label>
                      <select
                        value={filters.rating}
                        onChange={(e) =>
                          setFilters({ ...filters, rating: e.target.value })
                        }
                      >
                        <option value="">Any</option>
                        <option value="7">7+</option>
                        <option value="8">8+</option>
                        <option value="9">9+</option>
                      </select>
                    </div>
                  </div>
                  <div className="filter-actions">
                    <button
                      onClick={applyFilters}
                      className="search-btn"
                    >
                      Apply Filters
                    </button>
                    <button
                      onClick={resetFilters}
                      className="filter-btn"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
  
      {/* Scrollable Content Section */}
      <div className="content-container">
        <div className="container">
          {/* Error Message */}
          {error && <p className="error-message">{error}</p>}
  
          {/* Loading and Content Sections */}
          {isLoading && isNewSearch && (
            <div className="loading-skeleton">
              <MovieSkeleton darkMode={darkMode} />
              <MovieSkeleton darkMode={darkMode} />
              <MovieSkeleton darkMode={darkMode} />
              <MovieSkeleton darkMode={darkMode} />
            </div>
          )}
  
          {(!isLoading || !isNewSearch) && (
            <div className="movie-grid">
              {getCurrentTabContent().map((movie) => (
                <div
                  key={movie.imdbID}
                  onClick={() => fetchMovieDetails(movie.imdbID)}
                  className={`movie-card ${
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
                    className="movie-poster"
                  />
                  <div className="movie-details">
                    <h2 className="movie-title">{movie.Title}</h2>
                    <p className="movie-info">
                      <strong>Year:</strong> {movie.Year}
                    </p>
                    {movie.Type && (
                      <p className="movie-info">
                        <strong>Type:</strong> {movie.Type}
                      </p>
                    )}
                    {movie.imdbRating && (
                      <p className="movie-info">
                        <strong>IMDB Rating:</strong> {movie.imdbRating}
                      </p>
                    )}
  
                    <div
                      className="favorite-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(movie);
                      }}
                    >
                      {favorites.some((fav) => fav.imdbID === movie.imdbID) ? (
                        <span className="icon filled">❤️</span>
                      ) : (
                        <span className="icon">🤍</span>
                      )}
                    </div>
  
                    {activeTab === "watchlist" && (
                      <div className="watchlist-actions">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchedStatus(movie.imdbID);
                          }}
                          className={`watchlist-btn ${
                            movie.watched ? "watched" : ""
                          }`}
                        >
                          {movie.watched ? "✓ Watched" : "Mark as Watched"}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromWatchlist(movie.imdbID);
                          }}
                          className="watchlist-btn remove"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    {activeTab === "watchlist" && movie.addedDate && (
                      <p className="added-date">
                        Added: {new Date(movie.addedDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
  
              {activeTab === "search" && showPaginationSkeletons && (
                <>
                  <MovieSkeleton darkMode={darkMode} />
                  <MovieSkeleton darkMode={darkMode} />
                </>
              )}
            </div>
          )}
  
          {activeTab === "search" &&
            movies.length > 0 &&
            !isLoadingMore &&
            movies.length < totalResults && (
              <div ref={ref} style={{ height: "1px" }}></div>
            )}
  
          {activeTab === "search" &&
            movies.length > 0 &&
            movies.length >= totalResults && (
              <p className="end-results">You've reached the end</p>
            )}
  
          {activeTab !== "search" && getCurrentTabContent().length === 0 && (
            <div className="empty-state">
              <p>
                {activeTab === "favorites"
                  ? "No favorites yet. Search for movies and click the heart to add them!"
                  : "Your watchlist is empty. Search for movies and add them to your watchlist!"}
              </p>
            </div>
          )}
        </div>
      </div>
  
      {isModalOpen && selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setIsModalOpen(false)}
          darkMode={darkMode}
          toggleFavorite={toggleFavorite}
          favorites={favorites}
          addToWatchlist={addToWatchlist}
          watchlist={watchlist}
          toggleWatchedStatus={toggleWatchedStatus}
        />
      )}
    </div>
  );
}

export default App;

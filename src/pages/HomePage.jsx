import React, { useState, useContext, useCallback, useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { MovieContext } from "../contexts/MovieContext";
import { searchMovies, loadMoreMovies, getMovieDetails } from "../helpers/api/omdb";
import { useSpeechRecognition } from "../helpers/hooks/useSpeechRecognition";
import MovieCard from "../components/MovieCard/MovieCard";
import MovieSkeleton from "../components/Modals/MovieSkeleton";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Tabs from "../components/UI/Tabs";
import MainLayout from "../components/Layout/MainLayout";

const HomePage = ({ darkMode }) => {
  const {
    movies,
    setMovies,
    favorites,
    watchlist,
    error,
    setError,
    totalResults,
    setTotalResults,
    selectedMovie,
    setSelectedMovie,
    toggleFavorite,
    addToWatchlist,
    toggleWatchedStatus,
    removeFromWatchlist,
  } = useContext(MovieContext);

  const [movieName, setMovieName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isNewSearch, setIsNewSearch] = useState(false);
  const [filters, setFilters] = useState({
    year: "",
    type: "",
    rating: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState("search");
  const [watchlistNotification, setWatchlistNotification] = useState(null);

  const { isListening, interimTranscript, speechSupported, startListening } =
    useSpeechRecognition((text) => {
      setMovieName(text);
      handleSearch(text);
    });

  const [ref, inView] = useInView({
    threshold: 0.1,
    triggerOnce: false,
  });

  const handleSearch = useCallback(
    async (searchTerm = movieName) => {
      if (!searchTerm.trim()) {
        setError("Please enter a movie name.");
        setMovies([]);
        return;
      }

      setIsLoading(true);
      setIsNewSearch(true);
      try {
        const data = await searchMovies(searchTerm, filters);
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
    },
    [movieName, filters, setMovies, setTotalResults, setError]
  );

  const loadMore = useCallback(async () => {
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
      const data = await loadMoreMovies(movieName, nextPage, filters);
      if (data.Response === "True") {
        setMovies((prev) => [...prev, ...data.Search]);
      }
    } catch (err) {
      console.error("Error loading more movies:", err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [
    movieName,
    filters,
    isLoading,
    isLoadingMore,
    isNewSearch,
    movies.length,
    totalResults,
    setMovies,
  ]);

  const fetchMovieDetails = async (imdbID) => {
    setIsModalLoading(true);
    try {
      const data = await getMovieDetails(imdbID);
      if (data.Response === "True") {
        setSelectedMovie(data);
      }
    } catch (err) {
      setError("Failed to fetch movie details.");
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const applyFilters = () => {
    setShowFilters(false);
    if (movieName.trim()) {
      handleSearch();
    }
  };

  const resetFilters = () => {
    setFilters({
      year: "",
      type: "",
      rating: "",
    });
  };

  const showPaginationSkeletons = isLoadingMore && movies.length < totalResults;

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

  useEffect(() => {
    if (
      inView &&
      movies.length > 0 &&
      !isLoading &&
      !isLoadingMore &&
      !isNewSearch &&
      movies.length < totalResults
    ) {
      loadMore();
    }
  }, [
    inView,
    loadMore,
    isLoading,
    isLoadingMore,
    isNewSearch,
    movies.length,
    totalResults,
  ]);

  useEffect(() => {
    if (watchlistNotification) {
      const timer = setTimeout(() => setWatchlistNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [watchlistNotification]);

  return (
    <>
      <MainLayout darkMode={darkMode}>
      {watchlistNotification && (
        <div className={`notification ${darkMode ? "notification-dark" : ""}`}>
          {watchlistNotification}
        </div>
      )}

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Tabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
          favoritesCount={favorites.length}
          watchlistCount={watchlist.length}
        />

        {activeTab === "search" && (
          <>
            <div className="flex flex-col sm:flex-row gap-4 items-center mb-6">
              <div className="relative w-full sm:flex-1">
                <Input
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
                  darkMode={darkMode}
                  disabled={isListening}
                />
                {speechSupported && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      isListening ? startListening().stop() : startListening();
                    }}
                    className={`absolute right-12 top-1/2 transform -translate-y-1/2 p-1 rounded-full ${
                      darkMode ? "hover:bg-gray-700" : "hover:bg-gray-200"
                    } ${isListening ? "animate-pulse text-red-500" : ""}`}
                    aria-label={
                      isListening ? "Stop listening" : "Start voice search"
                    }
                  >
                    {isListening ? "🎙️" : "🎤"}
                  </button>
                )}
              </div>

              <Button
                onClick={() => handleSearch()}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                Search
              </Button>
              <Button
                onClick={() => setShowFilters(!showFilters)}
                darkMode={darkMode}
                secondary
              >
                {showFilters ? "Hide Filters" : "Show Filters"}
              </Button>
            </div>

            {showFilters && (
              <div
                className={`p-4 mb-6 rounded-lg ${
                  darkMode ? "bg-gray-800" : "bg-gray-200"
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block mb-1">Year</label>
                    <Input
                      type="text"
                      placeholder="e.g. 2020"
                      value={filters.year}
                      onChange={(e) =>
                        setFilters({ ...filters, year: e.target.value })
                      }
                      darkMode={darkMode}
                    />
                  </div>
                  <div>
                    <label className="block mb-1">Type</label>
                    <select
                      value={filters.type}
                      onChange={(e) =>
                        setFilters({ ...filters, type: e.target.value })
                      }
                      className={`w-full px-3 py-2 rounded border ${
                        darkMode
                          ? "bg-gray-700 border-gray-600"
                          : "bg-white border-gray-300"
                      }`}
                    >
                      <option value="">All</option>
                      <option value="movie">Movie</option>
                      <option value="series">Series</option>
                      <option value="episode">Episode</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1">Min Rating</label>
                    <select
                      value={filters.rating}
                      onChange={(e) =>
                        setFilters({ ...filters, rating: e.target.value })
                      }
                      className={`w-full px-3 py-2 rounded border ${
                        darkMode
                          ? "bg-gray-700 border-gray-600"
                          : "bg-white border-gray-300"
                      }`}
                    >
                      <option value="">Any</option>
                      <option value="7">7+</option>
                      <option value="8">8+</option>
                      <option value="9">9+</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={applyFilters} primary>
                    Apply Filters
                  </Button>
                  <Button onClick={resetFilters} darkMode={darkMode} secondary>
                    Reset
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {error && (
          <p
            className={`text-center mb-4 font-semibold ${
              darkMode ? "text-red-400" : "text-red-500"
            }`}
          >
            {error}
          </p>
        )}

        {isLoading && isNewSearch && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <MovieSkeleton darkMode={darkMode} />
            <MovieSkeleton darkMode={darkMode} />
            <MovieSkeleton darkMode={darkMode} />
            <MovieSkeleton darkMode={darkMode} />
          </div>
        )}

        {(!isLoading || !isNewSearch) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {getCurrentTabContent().map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                darkMode={darkMode}
                isFavorite={favorites.some(
                  (fav) => fav.imdbID === movie.imdbID
                )}
                onToggleFavorite={toggleFavorite}
                onCardClick={fetchMovieDetails}
                activeTab={activeTab}
                onToggleWatched={toggleWatchedStatus}
                onRemoveFromWatchlist={removeFromWatchlist}
              />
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
            <p
              className={`text-center py-4 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              You've reached the end
            </p>
          )}

        {activeTab !== "search" && getCurrentTabContent().length === 0 && (
          <p
            className={`text-center py-8 ${
              darkMode ? "text-gray-400" : "text-gray-500"
            }`}
          >
            {activeTab === "favorites"
              ? "No favorites yet. Search for movies and click the star to add them!"
              : "Your watchlist is empty. Search for movies and add them to your watchlist!"}
          </p>
        )}
      </div>
      </MainLayout>
    </>
  );
};

export default HomePage;

import React from "react";
import "./Tabs.css";

const Tabs = ({ 
  activeTab, 
  setActiveTab, 
  darkMode, 
  favoritesCount, 
  watchlistCount 
}) => {
  return (
    <div className={`tabs ${darkMode ? "tabs-dark" : ""}`}>
      <button
        onClick={() => setActiveTab("search")}
        className={`tab ${activeTab === "search" ? "tab-active" : ""}`}
      >
        Search
      </button>
      <button
        onClick={() => setActiveTab("favorites")}
        className={`tab ${activeTab === "favorites" ? "tab-active" : ""}`}
      >
        Favorites ({favoritesCount})
      </button>
      <button
        onClick={() => setActiveTab("watchlist")}
        className={`tab ${activeTab === "watchlist" ? "tab-active" : ""}`}
      >
        Watchlist ({watchlistCount})
      </button>
    </div>
  );
};

export default Tabs;
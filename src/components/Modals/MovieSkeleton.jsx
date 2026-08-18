const MovieSkeleton = ({ darkMode }) => (
  <div className={`skeleton-card ${darkMode ? 'dark' : ''}`}>
    <div className="skeleton-poster animate-pulse"></div>
    <div className="skeleton-content">
      <div className="skeleton-title animate-pulse"></div>
      <div className="skeleton-meta animate-pulse"></div>
      <div className="skeleton-meta animate-pulse"></div>
      <div className="skeleton-meta animate-pulse" style={{ width: '60%' }}></div>
    </div>
    <div className="skeleton-favorite animate-pulse"></div>
  </div>
);

export default MovieSkeleton;
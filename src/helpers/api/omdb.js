const API_KEY = "39d58410";

export const searchMovies = async (query, filters = {}) => {
  let url = `https://www.omdbapi.com/?s=${query}&apikey=${API_KEY}`;
  if (filters.year) url += `&y=${filters.year}`;
  if (filters.type) url += `&type=${filters.type}`;

  const res = await fetch(url);
  return await res.json();
};

export const getMovieDetails = async (imdbID) => {
  const res = await fetch(
    `https://www.omdbapi.com/?i=${imdbID}&apikey=${API_KEY}`
  );
  return await res.json();
};

export const loadMoreMovies = async (query, page, filters = {}) => {
  let url = `https://www.omdbapi.com/?s=${query}&page=${page}&apikey=${API_KEY}`;
  if (filters.year) url += `&y=${filters.year}`;
  if (filters.type) url += `&type=${filters.type}`;

  const res = await fetch(url);
  return await res.json();
};
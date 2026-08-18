import React from "react";
import "./MainLayout.css";

const MainLayout = ({ children, darkMode }) => {
  return (
    <div className={`main-layout ${darkMode ? "dark" : ""}`}>
      {children}
    </div>
  );
};

export default MainLayout;
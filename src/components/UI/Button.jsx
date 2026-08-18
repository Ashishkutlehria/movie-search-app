import React from "react";
import "./Button.css";

const Button = ({ 
  children, 
  onClick, 
  primary = false, 
  secondary = false, 
  darkMode = false, 
  className = "", 
  ...props 
}) => {
  const baseClasses = "btn";
  const modeClasses = darkMode ? "btn-dark" : "btn-light";
  const variantClasses = primary ? "btn-primary" : secondary ? "btn-secondary" : "";
  
  return (
    <button
      className={`${baseClasses} ${modeClasses} ${variantClasses} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
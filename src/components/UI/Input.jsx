import React from "react";
import "./Input.css";

const Input = ({ 
  type = "text", 
  value, 
  onChange, 
  placeholder, 
  darkMode = false, 
  className = "", 
  ...props 
}) => {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`input ${darkMode ? "input-dark" : ""} ${className}`}
      {...props}
    />
  );
};

export default Input;
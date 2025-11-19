import React from "react";
import "../../styles/courses/input.css";

export default function Input({ className = "", type = "text", ...props }) {
  const classes = ["input", className].filter(Boolean).join(" ");
  return (
    <input
      data-slot="input"
      type={type}
      className={classes}
      {...props}
    />
  );
}



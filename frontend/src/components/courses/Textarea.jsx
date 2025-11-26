import React from "react";
import "../../styles/courses/textarea.css";

export default function Textarea({ className = "", ...props }) {
  const classes = ["textarea", className].filter(Boolean).join(" ");
  return (
    <textarea
      data-slot="textarea"
      className={classes}
      {...props}
    />
  );
}



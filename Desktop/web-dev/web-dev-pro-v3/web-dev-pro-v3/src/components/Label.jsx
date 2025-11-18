import React from "react";
import { cn } from "../utils";
import "../../styles/label.css";

export default function Label({ className = "", disabled = false, ...props }) {
  return (
    <label
      data-slot="label"
      data-disabled={disabled ? "true" : undefined}
      className={cn("label", className)}
      aria-disabled={disabled || undefined}
      {...props}
    />
  );
}



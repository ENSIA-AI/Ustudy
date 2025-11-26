import React, { useState } from "react";
import { cn } from "../../utils/cn";
import "../../styles/courses/avatar.css";

export function Avatar({ className = "", children, ...props }) {
  return (
    <div data-slot="avatar" className={cn("avatar", className)} {...props}>
      {children}
    </div>
  );
}

export function AvatarImage({ className = "", onError, ...props }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return null;
  }

  return (
    <img
      data-slot="avatar-image"
      className={cn("avatar__image", className)}
      onError={(event) => {
        setHasError(true);
        if (onError) {
          onError(event);
        }
      }}
      {...props}
    />
  );
}

export function AvatarFallback({ className = "", children, ...props }) {
  return (
    <div
      data-slot="avatar-fallback"
      className={cn("avatar__fallback", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export default Avatar;



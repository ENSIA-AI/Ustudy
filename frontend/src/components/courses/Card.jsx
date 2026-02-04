import React from "react";
import "./Card.css";

export function Card({ className = "", children, ...props }) {
  return (
    <div className={`card ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className = "", children, ...props }) {
  return (
    <div className={`card__header ${className}`.trim()} data-slot="card-header" {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className = "", children, ...props }) {
  return (
    <h3 className={`card__title ${className}`.trim()} data-slot="card-title" {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className = "", children, ...props }) {
  return (
    <p className={`card__description ${className}`.trim()} data-slot="card-description" {...props}>
      {children}
    </p>
  );
}

export function CardContent({ className = "", children, ...props }) {
  return (
    <div className={`card__content ${className}`.trim()} data-slot="card-content" {...props}>
      {children}
    </div>
  );
}

export function CardAction({ className = "", children, ...props }) {
  return (
    <div className={`card__action ${className}`.trim()} data-slot="card-action" {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className = "", children, ...props }) {
  return (
    <div className={`card__footer ${className}`.trim()} data-slot="card-footer" {...props}>
      {children}
    </div>
  );
}

export default Card;

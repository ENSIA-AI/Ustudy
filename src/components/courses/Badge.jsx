import React from "react";
import { cn } from "../../utils/cn";
import "../../styles/courses/badge.css";

const variantClassMap = {
  default: "badge--default",
  secondary: "badge--secondary",
  destructive: "badge--destructive",
  outline: "badge--outline",
};

export default function Badge({
  className = "",
  variant = "default",
  asChild = false,
  children,
  ...props
}) {
  const classes = cn(
    "badge",
    variantClassMap[variant] || variantClassMap.default,
    className
  );

  if (asChild && children) {
    const child = React.Children.only(children);
    return React.cloneElement(child, {
      className: cn(child.props.className, classes),
      "data-slot": "badge",
      ...props,
    });
  }

  return (
    <span data-slot="badge" className={classes} {...props}>
      {children}
    </span>
  );
}



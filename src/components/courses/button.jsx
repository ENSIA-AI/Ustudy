import "../../styles/courses/button.css";

const VARIANT_CLASSES = {
  default: "btn--default",
  destructive: "btn--destructive",
  outline: "btn--outline",
  secondary: "btn--secondary",
  ghost: "btn--ghost",
  link: "btn--link",
};

const SIZE_CLASSES = {
  default: "btn--default-size",
  sm: "btn--sm",
  lg: "btn--lg",
  icon: "btn--icon",
};

export default function Button({
  variant = "default",
  size = "default",
  className = "",
  children,
  ...props
}) {
  const classes = [
    "btn",
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
    SIZE_CLASSES[size] || SIZE_CLASSES.default,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

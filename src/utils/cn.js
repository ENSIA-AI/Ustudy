// Simple className utility function (replaces Tailwind's cn)
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

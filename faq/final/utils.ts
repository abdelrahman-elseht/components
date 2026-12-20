// Minimal stand-in for the project's cn() helper (clsx + tailwind-merge).
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

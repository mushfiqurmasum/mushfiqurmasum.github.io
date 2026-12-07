/** Tiny class-name joiner so conditional Tailwind classes stay readable. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Current year, used by the footer and the "years behind the lens" counter. */
export function currentYear(): number {
  return new Date().getFullYear()
}

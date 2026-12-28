// Only return known application paths. Reject encoded separators, dot segments,
// origins and query strings even when a callback URL was edited by hand.
export function teacherDestination(value: string | null): string {
  return value && /^\/(?:(?:hi\/)?(?:content|classroom|resources|ncert-class-\d+-[a-z-]+)|dashboard|admin)(\/[a-zA-Z0-9_-]+)*\/?$/.test(value)
    ? value : "/dashboard";
}

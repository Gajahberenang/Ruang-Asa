export function isSupabaseNetworkError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const value = error as { name?: unknown; status?: unknown; code?: unknown };
  return (
    value.status === 0 ||
    value.code === "fetch_error" ||
    (typeof value.name === "string" && /fetch|network/i.test(value.name))
  );
}

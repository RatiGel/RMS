/**
 * fetch + JSON for react-query. Throws on non-2xx so queries land in `isError`
 * instead of resolving to an error payload (or an HTML error page) as data.
 */
export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${url} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

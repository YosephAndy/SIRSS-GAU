export async function fetcher<T = any>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Fetch error ${res.status} ${res.statusText} - ${text}`)
  }
  return res.json()
}

// default export for compatibility
export default fetcher

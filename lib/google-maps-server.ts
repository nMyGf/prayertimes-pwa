import { NextResponse } from "next/server"

// Server-only key: never prefix it with NEXT_PUBLIC_.
const SERVER_KEY = process.env.GOOGLE_MAPS_SERVER_KEY

export function parseCoord(value: string | null, max: number): number | null {
  if (value === null || value.trim() === "") return null
  const n = Number(value)
  if (!Number.isFinite(n) || Math.abs(n) > max) return null
  // Round to ~11 m so responses cache well and requests can't be used to fan out.
  return Math.round(n * 10000) / 10000
}

export function badRequest(message: string) {
  return NextResponse.json({ status: "INVALID_REQUEST", error: message }, { status: 400 })
}

export async function callGoogle(path: string, params: Record<string, string>, maxAgeSeconds: number) {
  if (!SERVER_KEY) {
    return NextResponse.json({ status: "REQUEST_DENIED", error: "Server key not configured" }, { status: 500 })
  }
  const url = new URL(`https://maps.googleapis.com/maps/api/${path}/json`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  url.searchParams.set("key", SERVER_KEY)
  try {
    const res = await fetch(url, { cache: "no-store" })
    const data = await res.json()
    delete data.error_message // can mention the key or project; not useful to the browser
    return NextResponse.json(data, {
      headers: { "Cache-Control": `public, s-maxage=${maxAgeSeconds}, stale-while-revalidate=86400` },
    })
  } catch {
    return NextResponse.json({ status: "UNKNOWN_ERROR" }, { status: 502 })
  }
}

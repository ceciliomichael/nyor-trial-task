import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { query } = await req.json();
    if (!query) return NextResponse.json({ error: "Query is required" }, { status: 400 });

    const searxngUrl = process.env.SEARXNG_URL;
    if (!searxngUrl) throw new Error("SEARXNG_URL is not configured in .env");
    
    const cleanUrl = searxngUrl.replace(/\/$/, "");

    const res = await fetch(`${cleanUrl}/search?q=${encodeURIComponent(query)}&format=json`, {
      headers: { "User-Agent": "AllSpaces-NYOR-Test/1.0" }
    });
    
    if (!res.ok) throw new Error(`SearxNG API failed with status: ${res.status}`);
    
    const data = await res.json();
    const urls = (data.results || []).slice(0, 4).map((r: any) => ({ url: r.url, title: r.title, snippet: r.content }));
    
    return NextResponse.json({ urls });
  } catch (error: any) {
    console.error("Producer Search Error:", error);
    return NextResponse.json({ error: error.message || "Failed to search" }, { status: 500 });
  }
}

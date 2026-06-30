import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "URL is required" }, { status: 400 });

    const pageRes = await fetch(url, { 
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
      signal: AbortSignal.timeout(4000) 
    });
    
    if (!pageRes.ok) throw new Error("Failed to fetch");
    
    const html = await pageRes.text();
    const $ = cheerio.load(html);
    $('script, style, noscript, iframe, img, svg, nav, footer, header').remove();
    
    const rawText = $('body').text().replace(/\s+/g, ' ').trim();
    const content = rawText.substring(0, 3000); 
    
    return NextResponse.json({ content });
  } catch (error: any) {
    return NextResponse.json({ content: "" });
  }
}

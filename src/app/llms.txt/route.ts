import { getSiteData } from "@/lib/data";
import { llmsText } from "@/lib/seo";

/** /llms.txt — a plain summary of AbroLabs for AI assistants, built from the dashboard data. */
export async function GET() {
  const text = llmsText(await getSiteData());
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

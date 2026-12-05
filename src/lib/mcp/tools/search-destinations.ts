import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { DESTINATIONS } from "../../data";
export default defineTool({
  name: "search_destinations", title: "Search travel destinations",
  description: "Search the bundled travel guide; guide budgets are indicative, not live quotes.",
  inputSchema: { query: z.string().max(120).default("").describe("Destination, country code or region to search.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query }) => {
    const q = query.toLowerCase();
    const matches = DESTINATIONS.filter(d => `${d.name} ${d.country} ${d.region}`.toLowerCase().includes(q)).slice(0, 20);
    return { content: [{ type: "text", text: matches.map(d => `${d.id}: ${d.name}, ${d.region} (${d.country}); best season ${d.bestTime}`).join("\n") || "No destinations match." }] };
  },
});

import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchDestinations from "./tools/search-destinations";
import listConversations from "./tools/list-conversations";
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";
export default defineMcp({
  name: "skymate", title: "SkyMate", version: "0.2.0",
  instructions: "SkyMate guide search and account-scoped conversation listings. Guide estimates are not live prices. Personal trips, visits, journal photos and favorites are stored only in the user's browser and are not available from this remote server.",
  auth: auth.oauth.issuer({ issuer: `https://${projectRef}.supabase.co/auth/v1`, acceptedAudiences: "authenticated", requireOAuthClientClaim: true }),
  tools: [searchDestinations, listConversations],
});

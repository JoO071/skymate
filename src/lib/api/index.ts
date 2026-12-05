/**
 * Every call the app makes to the SkyMate API, one module per area. Screens import from
 * here (or from `src/api/client.ts`, which picks between the API and the on-device copy).
 */
export { API_BASE_URL, API_PREFIX } from "./config";
export { ApiError, apiReachable, forgetProbe, getToken, setToken, request } from "./http";
export { currentUser, loginWithPassword, registerAccount, signOut } from "./auth";
export type { AuthSession, AuthUser, RegisterInput } from "./auth";
export { getTrip, listTrips } from "./trips";
export type { ApiTrip, Pace } from "./trips";
export { createConversation, deleteConversation, getConversation, listConversations, listMessages, sendMessage } from "./assistant";
export type { Conversation, ConversationMessage, ConversationRole, ConversationTurn } from "./assistant";
export { fetchWeather, type Weather } from "./weather";
export { fetchRates, type Rates } from "./rates";

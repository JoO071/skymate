/**
 * Which assistant the chat screen talks to.
 *
 * "skymatechat" is the AI team's own service at skymatechat.runasp.net.
 * "skymate-api" is the conversations endpoint inside the SkyMate API.
 *
 * Both code paths stay in the app. Flip this one constant to go back to the SkyMate API chat;
 * nothing else needs to change.
 */
export const CHAT_BACKEND: "skymatechat" | "skymate-api" = "skymatechat";

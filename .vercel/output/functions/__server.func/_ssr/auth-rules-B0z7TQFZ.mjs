//#region node_modules/.nitro/vite/services/ssr/assets/auth-rules-B0z7TQFZ.js
function validEmail(email) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
function passwordScore(password) {
	return [
		password.length >= 12,
		/[a-z]/.test(password) && /[A-Z]/.test(password),
		/\d/.test(password),
		/[^A-Za-z0-9]/.test(password)
	].filter(Boolean).length;
}
function validateAuthForm(fields) {
	const errors = {};
	if (!validEmail(fields.email)) errors.email = "Enter a valid email address.";
	if (fields.mode === "forgot") return errors;
	if (!fields.password) errors.password = "Enter your password.";
	if (fields.mode === "up") {
		if ((fields.fullName?.trim().length ?? 0) < 2) errors.fullName = "Enter your full name.";
		if (fields.password.length < 12) errors.password = "Use at least 12 characters.";
		if (fields.password !== fields.confirmPassword) errors.confirmPassword = "Passwords do not match.";
		if (!fields.acceptedTerms) errors.terms = "Accept the Terms and Privacy Policy to continue.";
	}
	return errors;
}
function validatePasswordReset(password, confirmPassword) {
	const errors = {};
	if (password.length < 12) errors.password = "Use at least 12 characters.";
	if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
	return errors;
}
var REMEMBER_KEY = "skymate:session-preference";
var TAB_KEY = "skymate:tab-session";
function shouldEndTabSession(preference, tabActive) {
	return preference === "tab" && tabActive !== "active";
}
function setSessionPreference(remember) {
	window.localStorage.setItem(REMEMBER_KEY, remember ? "persistent" : "tab");
	window.sessionStorage.setItem(TAB_KEY, "active");
}
function clearSessionPreference() {
	window.localStorage.removeItem(REMEMBER_KEY);
	window.sessionStorage.removeItem(TAB_KEY);
}
function enforceSessionPreference() {
	if (!shouldEndTabSession(window.localStorage.getItem(REMEMBER_KEY), window.sessionStorage.getItem(TAB_KEY))) return false;
	clearSessionPreference();
	return true;
}
//#endregion
export { validateAuthForm as a, setSessionPreference as i, enforceSessionPreference as n, validatePasswordReset as o, passwordScore as r, clearSessionPreference as t };

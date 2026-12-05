import { n as __exportAll$1 } from "../_runtime.mjs";
import { c as booleanType, f as literalType, h as stringType, m as objectType, p as numberType, u as discriminatedUnionType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/skymate-actions-nrb8OK4q.js
var skymate_actions_nrb8OK4q_exports = /* @__PURE__ */ __exportAll$1({
	n: () => skymate_actions_exports,
	t: () => skyMateAction
});
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var skymate_actions_exports = /* @__PURE__ */ __exportAll({
	routeFor: () => routeFor,
	skyMateAction: () => skyMateAction
});
var email = stringType().trim().email().max(256);
var pwd = stringType().min(1).max(1024);
var id = numberType().int().positive();
var text = (max) => stringType().trim().min(1).max(max);
/** Every SkyMate API operation the web app may call, validated before it reaches the server. */
var skyMateAction = discriminatedUnionType("op", [
	objectType({
		op: literalType("register"),
		firstName: text(100),
		lastName: text(100),
		email,
		password: pwd,
		confirmPassword: pwd
	}),
	objectType({
		op: literalType("login"),
		email,
		password: pwd
	}),
	objectType({
		op: literalType("confirmEmail"),
		email,
		token: text(2048)
	}),
	objectType({
		op: literalType("resendConfirmation"),
		email
	}),
	objectType({
		op: literalType("forgotPassword"),
		email
	}),
	objectType({
		op: literalType("resetPassword"),
		email,
		token: text(2048),
		newPassword: pwd,
		confirmPassword: pwd
	}),
	objectType({
		op: literalType("confirmEmailChange"),
		userId: id,
		newEmail: email,
		token: text(2048)
	}),
	objectType({ op: literalType("load") }),
	objectType({ op: literalType("logout") }),
	objectType({ op: literalType("logoutAll") }),
	objectType({
		op: literalType("changePassword"),
		currentPassword: pwd,
		newPassword: pwd,
		confirmPassword: pwd
	}),
	objectType({
		op: literalType("changeEmail"),
		newEmail: email,
		currentPassword: pwd
	}),
	objectType({
		op: literalType("deleteAccount"),
		password: pwd
	}),
	objectType({
		op: literalType("updateProfile"),
		firstName: text(100),
		lastName: text(100)
	}),
	objectType({
		op: literalType("setPhone"),
		phoneNumber: stringType().trim().regex(/^\+[1-9]\d{6,14}$/, "Use international format, e.g. +201001234567")
	}),
	objectType({ op: literalType("removePhone") }),
	objectType({
		op: literalType("savePreference"),
		id: id.optional(),
		type: text(100),
		interest: text(200),
		pace: text(50)
	}),
	objectType({
		op: literalType("deletePreference"),
		id
	}),
	objectType({
		op: literalType("trip"),
		id
	}),
	objectType({
		op: literalType("messages"),
		id
	}),
	objectType({
		op: literalType("createConversation"),
		title: stringType().trim().max(200).optional(),
		tripId: id.optional()
	}),
	objectType({
		op: literalType("sendMessage"),
		id,
		content: text(4e3)
	}),
	objectType({
		op: literalType("deleteConversation"),
		id
	}),
	objectType({
		op: literalType("feedback"),
		id,
		messageId: id,
		isHelpful: booleanType()
	}),
	objectType({ op: literalType("kbList") }),
	objectType({
		op: literalType("kbSave"),
		id: id.optional(),
		title: text(200),
		content: text(2e4),
		isActive: booleanType()
	}),
	objectType({
		op: literalType("kbDelete"),
		id
	}),
	objectType({ op: literalType("kbSeed") }),
	objectType({ op: literalType("exportTraining") })
]);
/** Pure mapping from an action to the documented SkyMate REST call. */
function routeFor(a) {
	const { op, ...rest } = a;
	const open = (path, body = rest) => ({
		path,
		method: "POST",
		body,
		auth: false
	});
	switch (a.op) {
		case "register": return open("/auth/register");
		case "login": return open("/auth/login");
		case "confirmEmail": return open("/auth/confirm-email");
		case "resendConfirmation": return open("/auth/resend-confirmation");
		case "forgotPassword": return open("/auth/forgot-password");
		case "resetPassword": return open("/auth/reset-password");
		case "confirmEmailChange": return open("/auth/confirm-email-change");
		case "load": return {
			path: "/users/me",
			method: "GET",
			auth: true
		};
		case "logout": return {
			path: "/auth/logout",
			method: "POST",
			auth: true
		};
		case "logoutAll": return {
			path: "/auth/logout-all",
			method: "POST",
			auth: true
		};
		case "changePassword": return {
			path: "/auth/change-password",
			method: "POST",
			body: rest,
			auth: true
		};
		case "changeEmail": return {
			path: "/auth/email",
			method: "PUT",
			body: rest,
			auth: true
		};
		case "deleteAccount": return {
			path: "/auth/account",
			method: "DELETE",
			body: rest,
			auth: true
		};
		case "updateProfile": return {
			path: "/users/me",
			method: "PUT",
			body: rest,
			auth: true
		};
		case "setPhone": return {
			path: "/users/me/phone-number",
			method: "PUT",
			body: rest,
			auth: true
		};
		case "removePhone": return {
			path: "/users/me/phone-number",
			method: "DELETE",
			auth: true
		};
		case "savePreference": return a.id ? {
			path: `/users/me/preferences/${a.id}`,
			method: "PUT",
			body: {
				type: a.type,
				interest: a.interest,
				pace: a.pace
			},
			auth: true
		} : {
			path: "/users/me/preferences",
			method: "POST",
			body: {
				type: a.type,
				interest: a.interest,
				pace: a.pace
			},
			auth: true
		};
		case "deletePreference": return {
			path: `/users/me/preferences/${a.id}`,
			method: "DELETE",
			auth: true
		};
		case "trip": return {
			path: `/trips/${a.id}`,
			method: "GET",
			auth: true
		};
		case "messages": return {
			path: `/conversations/${a.id}/messages`,
			method: "GET",
			auth: true
		};
		case "createConversation": return {
			path: "/conversations",
			method: "POST",
			body: {
				title: a.title || "SkyMate web chat",
				...a.tripId ? { tripId: a.tripId } : {}
			},
			auth: true
		};
		case "sendMessage": return {
			path: `/conversations/${a.id}/messages`,
			method: "POST",
			body: { content: a.content },
			auth: true
		};
		case "deleteConversation": return {
			path: `/conversations/${a.id}`,
			method: "DELETE",
			auth: true
		};
		case "feedback": return {
			path: `/conversations/${a.id}/messages/${a.messageId}/feedback`,
			method: "POST",
			body: { isHelpful: a.isHelpful },
			auth: true
		};
		case "kbList": return {
			path: "/admin/assistant/knowledge-base",
			method: "GET",
			auth: true
		};
		case "kbSave": return a.id ? {
			path: `/admin/assistant/knowledge-base/${a.id}`,
			method: "PUT",
			body: {
				title: a.title,
				content: a.content,
				isActive: a.isActive
			},
			auth: true
		} : {
			path: "/admin/assistant/knowledge-base",
			method: "POST",
			body: {
				title: a.title,
				content: a.content,
				isActive: a.isActive
			},
			auth: true
		};
		case "kbDelete": return {
			path: `/admin/assistant/knowledge-base/${a.id}`,
			method: "DELETE",
			auth: true
		};
		case "kbSeed": return {
			path: "/admin/assistant/knowledge-base/seed-defaults",
			method: "POST",
			auth: true
		};
		case "exportTraining": return {
			path: "/admin/assistant/training-data/export",
			method: "GET",
			auth: true
		};
	}
}
//#endregion
export { skymate_actions_nrb8OK4q_exports as n, skyMateAction as t };

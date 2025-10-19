import { fail, redirect } from "@sveltejs/kit";
import type { Actions } from "./$types";

export const actions: Actions = {
  logout: async (event) => {
    let response: Response;
    try {
      response = await event.fetch("/api/auth/logout", {
        method: "POST",
      });
    } catch {
      return fail(500, {
        error: true,
        message:
          "Unable to reach the authentication service. Please try again.",
      });
    }

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");

    if (!response.ok) {
      let payload: unknown = null;

      if (isJson) {
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }
      }

      const message =
        (payload &&
          typeof payload === "object" &&
          "message" in payload &&
          typeof (payload as { message: unknown }).message === "string" &&
          (payload as { message: string }).message.trim()) ||
        "Failed to log out. Please try again.";

      return fail(response.status >= 400 ? response.status : 500, {
        error: true,
        message,
      });
    }

    if (isJson) {
      try {
        await response.json();
      } catch {
        // ignore parsing failure on successful responses
      }
    }

    throw redirect(303, "/login");
  },
};

import { fail, redirect } from "@sveltejs/kit";
import { z } from "zod";
import type { Actions } from "./$types";

const userSchema = z.object({
  email: z.email(),
  password: z.string().trim(),
});

export const actions: Actions = {
  default: async (event) => {
    const formData = await event.request.formData();
    const credentials = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };
    const userData = userSchema.safeParse(credentials);

    if (!userData.success) {
      return fail(400, {
        error: true,
        message: "The credentials are not matches with our records.",
      });
    }

    let response: Response;
    try {
      response = await event.fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData.data),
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
    const fallbackMessage = "The credentials are not matches with our records.";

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
          typeof payload.message === "string" &&
          payload.message.trim()) ||
        fallbackMessage;

      return fail(response.status >= 400 ? response.status : 500, {
        error: true,
        message,
      });
    }

    if (isJson) {
      try {
        await response.json();
      } catch {
        // Ignore parsing errors on successful responses.
      }
    }

    throw redirect(303, "/dashboard");
  },
};

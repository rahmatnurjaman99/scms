import { apiUrl } from "$lib/server/api";
import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async (event) => {
  const secureCookie = event.url.hostname !== "localhost";
  const cookieOptions = {
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: secureCookie,
  };
  const clearSession = () => {
    event.cookies.delete("auth_token", cookieOptions);
    event.cookies.delete("auth_token_type", cookieOptions);
  };

  let logoutUrl: string;
  try {
    logoutUrl = apiUrl("/auth/logout");
  } catch {
    clearSession();
    return json(
      {
        error: true,
        message: "Authentication service is not configured.",
      },
      { status: 500 },
    );
  }

  const token = event.cookies.get("auth_token");
  const tokenType = event.cookies.get("auth_token_type") ?? "Bearer";

  if (!token) {
    clearSession();
    return json({ success: true });
  }

  let response: Response;
  try {
    response = await event.fetch(logoutUrl, {
      method: "POST",
      headers: {
        Authorization: `${tokenType} ${token}`,
      },
    });
  } catch {
    clearSession();
    return json(
      {
        error: true,
        message:
          "Unable to reach the authentication service. Please try again.",
      },
      { status: 502 },
    );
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

    clearSession();
    return json(
      {
        error: true,
        message,
      },
      { status: response.status >= 400 ? response.status : 500 },
    );
  }

  clearSession();
  return json({ success: true });
};

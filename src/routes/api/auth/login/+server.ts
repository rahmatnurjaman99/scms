import { apiUrl } from "$lib/server/api";
import { json } from "@sveltejs/kit";
import { z } from "zod";
import type { RequestHandler } from "./$types";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().trim().min(1),
});

const loginResponseSchema = z.object({
  token: z.string().min(1),
  token_type: z.string().min(1),
  user: z.unknown().optional(),
});

export const POST: RequestHandler = async (event) => {
  let credentialsResult: ReturnType<typeof credentialsSchema.safeParse>;
  try {
    const body = await event.request.json();
    credentialsResult = credentialsSchema.safeParse(body);
  } catch {
    return json(
      {
        error: true,
        message: "Invalid request payload.",
      },
      { status: 400 },
    );
  }

  if (!credentialsResult.success) {
    return json(
      {
        error: true,
        message: "The credentials are not matches with our records.",
      },
      { status: 400 },
    );
  }

  let loginUrl: string;
  try {
    loginUrl = apiUrl("/auth/login");
  } catch {
    return json(
      {
        error: true,
        message: "Authentication service is not configured.",
      },
      { status: 500 },
    );
  }

  let response: Response;
  try {
    response = await event.fetch(loginUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentialsResult.data),
    });
  } catch {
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
        typeof (payload as { message: unknown }).message === "string" &&
        (payload as { message: string }).message.trim()) ||
      fallbackMessage;

    return json(
      {
        error: true,
        message,
      },
      { status: response.status >= 400 ? response.status : 500 },
    );
  }

  if (!isJson) {
    return json(
      {
        error: true,
        message: "Authentication service returned an unexpected response.",
      },
      { status: 500 },
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return json(
      {
        error: true,
        message: "Authentication service returned invalid data.",
      },
      { status: 500 },
    );
  }

  const loginData = loginResponseSchema.safeParse(payload);

  if (!loginData.success) {
    return json(
      {
        error: true,
        message: "Authentication service response missing required data.",
      },
      { status: 500 },
    );
  }

  const secureCookie = event.url.hostname !== "localhost";
  const cookieOptions = {
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: secureCookie,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };

  event.cookies.set("auth_token", loginData.data.token, cookieOptions);
  event.cookies.set(
    "auth_token_type",
    loginData.data.token_type,
    cookieOptions,
  );

  return json({
    success: true,
    user: loginData.data.user ?? null,
  });
};

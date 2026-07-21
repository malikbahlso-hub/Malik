import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";

const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "email",
].join(" ");

export async function GET(request: Request) {
  await requireRole([Role.GESCHAEFTSFUEHRER]);

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(
      new URL("/settings/email?error=google_not_configured", request.url),
    );
  }

  const redirectUri = new URL("/api/integrations/google/callback", request.url).toString();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_SCOPES,
  });

  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";

const MICROSOFT_SCOPES = [
  "offline_access",
  "https://graph.microsoft.com/Mail.Read",
  "https://graph.microsoft.com/Mail.Send",
  "https://graph.microsoft.com/User.Read",
].join(" ");

export async function GET(request: Request) {
  await requireRole([Role.GESCHAEFTSFUEHRER]);

  const clientId = process.env.MICROSOFT_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(
      new URL("/settings/email?error=microsoft_not_configured", request.url),
    );
  }

  const redirectUri = new URL("/api/integrations/microsoft/callback", request.url).toString();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    response_mode: "query",
    scope: MICROSOFT_SCOPES,
  });

  return NextResponse.redirect(
    `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params}`,
  );
}

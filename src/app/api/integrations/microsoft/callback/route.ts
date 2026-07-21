import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { Role, EmailProvider } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/token-crypto";

type MicrosoftTokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
};

type MicrosoftUserInfo = {
  mail?: string;
  userPrincipalName: string;
  displayName?: string;
};

export async function GET(request: Request) {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER]);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  const clientId = process.env.MICROSOFT_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/settings/email?error=microsoft_not_configured", request.url),
    );
  }

  const redirectUri = new URL("/api/integrations/microsoft/callback", request.url).toString();

  const tokenRes = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(
      new URL("/settings/email?error=microsoft_token_exchange_failed", request.url),
    );
  }

  const tokenJson = (await tokenRes.json()) as MicrosoftTokenResponse;

  const meRes = await fetch("https://graph.microsoft.com/v1.0/me", {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  const me = (await meRes.json()) as MicrosoftUserInfo;
  const emailAddress = me.mail ?? me.userPrincipalName;

  await prisma.emailAccount.upsert({
    where: { tenantId_emailAddress: { tenantId: user.tenantId, emailAddress } },
    create: {
      tenantId: user.tenantId,
      provider: EmailProvider.MICROSOFT,
      emailAddress,
      displayName: me.displayName,
      accessTokenEnc: encryptToken(tokenJson.access_token),
      refreshTokenEnc: tokenJson.refresh_token ? encryptToken(tokenJson.refresh_token) : undefined,
      tokenExpiresAt: new Date(Date.now() + tokenJson.expires_in * 1000),
      status: "VERBUNDEN",
    },
    update: {
      accessTokenEnc: encryptToken(tokenJson.access_token),
      ...(tokenJson.refresh_token
        ? { refreshTokenEnc: encryptToken(tokenJson.refresh_token) }
        : {}),
      tokenExpiresAt: new Date(Date.now() + tokenJson.expires_in * 1000),
      status: "VERBUNDEN",
    },
  });

  return NextResponse.redirect(new URL("/settings/email?connected=microsoft", request.url));
}

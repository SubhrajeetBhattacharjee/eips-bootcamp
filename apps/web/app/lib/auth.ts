import crypto from "crypto";
import { betterAuth } from "better-auth";
import { createAuthEndpoint, APIError } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";
import { verifyMessage, isAddress, getAddress } from "viem";
import { prisma } from "./prisma";
import { sendEmail } from "./email";

// Hard-code the canonical production URL here so Better-Auth's internal
// BETTER_AUTH_URL env reader never picks up the apex domain or a preview URL
// that would be 308-redirected by Vercel's edge before Google's callback lands.
const PRODUCTION_URL = "https://www.ethshala.com";

const getBaseURL = (): string => {
  // In production always use the www canonical domain
  if ((process.env.NODE_ENV as string) === "production") {
    return PRODUCTION_URL;
  }
  // Local or preview environments
  const url = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (url && typeof url === "string") {
    return url.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
};

const TRUSTED_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://192.168.1.3:3000",
  "http://192.168.1.5:3000",
  "http://192.168.0.104:3000",
  "https://www.ethshala.com",
  "https://ethshala.com",
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
    : []),
];

const resolveWalletSiweContext = (req: Request): { domain: string; uri: string } => {
  const fallbackUri = getBaseURL();
  const originHeader = req.headers.get("origin");
  if (originHeader) {
    try {
      const parsed = new URL(originHeader);
      const normalizedOrigin = parsed.origin;
      const isLocalDev =
        (process.env.NODE_ENV as string) !== "production" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
      if (isLocalDev || TRUSTED_ORIGINS.includes(normalizedOrigin)) {
        return { domain: parsed.host, uri: normalizedOrigin };
      }
    } catch {
      // Fall back to canonical URL below
    }
  }

  try {
    const fallbackParsed = new URL(fallbackUri);
    return { domain: fallbackParsed.host, uri: fallbackParsed.origin };
  } catch {
    return { domain: "www.ethshala.com", uri: PRODUCTION_URL };
  }
};

const walletAuthPlugin = () => ({
  id: "wallet-auth",
  endpoints: {
    walletNonce: createAuthEndpoint(
      "/wallet/nonce",
      {
        method: "POST",
        requireRequest: true,
      },
      async (ctx) => {
        const rawBody = ((ctx.body as Record<string, unknown> | undefined) ??
          (await ctx.request.json().catch(() => ({})))) as Record<string, unknown>;
        const rawAddress = typeof rawBody?.address === "string" ? rawBody.address.trim() : "";
        const rawChainId = Number(rawBody?.chainId ?? 1);
        const chainId = Number.isInteger(rawChainId) && rawChainId > 0 ? rawChainId : 1;

        if (!isAddress(rawAddress)) {
          throw APIError.fromStatus("BAD_REQUEST", {
            message: "Invalid Ethereum wallet address",
          });
        }

        const checksumAddress = getAddress(rawAddress);
        const cleanAddress = checksumAddress.toLowerCase();
        const identifier = `wallet-login:${cleanAddress}`;
        const nonce = crypto.randomBytes(16).toString("hex");
        const issuedAt = new Date().toISOString();
        const { domain, uri } = resolveWalletSiweContext(ctx.request);

        // Replace any previous pending challenge for this address
        await ctx.context.internalAdapter
          .deleteVerificationByIdentifier(identifier)
          .catch(() => {});

        await ctx.context.internalAdapter.createVerificationValue({
          identifier,
          value: nonce,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        });

        const message = [
          `${domain} wants you to sign in with your Ethereum account:`,
          checksumAddress,
          "",
          "Sign this message to securely authenticate with ETHShala. This does not cost any gas or initiate a transaction.",
          "",
          `URI: ${uri}`,
          "Version: 1",
          `Chain ID: ${chainId}`,
          `Nonce: ${nonce}`,
          `Issued At: ${issuedAt}`,
        ].join("\n");

        return ctx.json({ message, nonce });
      }
    ),
    walletVerify: createAuthEndpoint(
      "/wallet/verify",
      {
        method: "POST",
        requireRequest: true,
      },
      async (ctx) => {
        const rawBody = ((ctx.body as Record<string, unknown> | undefined) ??
          (await ctx.request.json().catch(() => ({})))) as Record<string, unknown>;
        const rawAddress = typeof rawBody?.address === "string" ? rawBody.address.trim() : "";
        const message = typeof rawBody?.message === "string" ? rawBody.message : "";
        const signature = typeof rawBody?.signature === "string" ? rawBody.signature.trim() : "";

        if (!isAddress(rawAddress) || !message || !/^0x[0-9a-fA-F]+$/.test(signature)) {
          throw APIError.fromStatus("BAD_REQUEST", {
            message: "Invalid wallet address, message, or signature",
          });
        }

        const checksumAddress = getAddress(rawAddress);
        const cleanAddress = checksumAddress.toLowerCase();
        const identifier = `wallet-login:${cleanAddress}`;

        const verification =
          await ctx.context.internalAdapter.findVerificationValue(identifier);
        if (!verification || new Date() > verification.expiresAt) {
          throw APIError.fromStatus("UNAUTHORIZED", {
            message: "Sign-in challenge expired or missing. Please try again.",
          });
        }

        const { domain: expectedDomain, uri: expectedUri } = resolveWalletSiweContext(ctx.request);
        const expectedNonceLine = `Nonce: ${verification.value}`;
        const expectedUriLine = `URI: ${expectedUri}`;
        if (
          !message.startsWith(`${expectedDomain} wants you to sign in`) ||
          !message.includes(expectedNonceLine) ||
          !message.includes(expectedUriLine) ||
          !message.toLowerCase().includes(cleanAddress)
        ) {
          throw APIError.fromStatus("UNAUTHORIZED", {
            message: "Malformed or mismatched SIWE challenge.",
          });
        }

        // Consume nonce immediately so it can never be replayed
        await ctx.context.internalAdapter.deleteVerificationByIdentifier(identifier);

        const isValid = await verifyMessage({
          address: checksumAddress as `0x${string}`,
          message,
          signature: signature as `0x${string}`,
        }).catch(() => false);

        if (!isValid) {
          throw APIError.fromStatus("UNAUTHORIZED", {
            message: "Wallet signature verification failed.",
          });
        }

        let dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              { walletAddress: cleanAddress },
              {
                accounts: {
                  some: {
                    providerId: "wallet",
                    accountId: cleanAddress,
                  },
                },
              },
            ],
          },
        });

        const shortAddr = `${checksumAddress.slice(0, 6)}...${checksumAddress.slice(-4)}`;

        if (!dbUser) {
          dbUser = await prisma.user.create({
            data: {
              email: `${cleanAddress}@wallet.ethshala.local`,
              walletAddress: cleanAddress,
              emailVerified: true,
              name: shortAddr,
              role: "STUDENT",
            },
          });
        } else if (!dbUser.walletAddress) {
          dbUser = await prisma.user.update({
            where: { id: dbUser.id },
            data: { walletAddress: cleanAddress },
          });
        }

        const existingWalletAccount = await prisma.account.findUnique({
          where: {
            providerId_accountId: {
              providerId: "wallet",
              accountId: cleanAddress,
            },
          },
        });

        if (!existingWalletAccount) {
          await prisma.account.create({
            data: {
              userId: dbUser.id,
              providerId: "wallet",
              accountId: cleanAddress,
            },
          });
        }

        const session = await ctx.context.internalAdapter.createSession(dbUser.id);
        if (!session) {
          throw APIError.fromStatus("INTERNAL_SERVER_ERROR", {
            message: "Failed to create session",
          });
        }

        await setSessionCookie(ctx, {
          session,
          user: {
            ...dbUser,
            name: dbUser.name || shortAddr,
          } as any,
        });

        return ctx.json({
          ok: true,
          user: {
            id: dbUser.id,
            name: dbUser.name || shortAddr,
            email: dbUser.email,
            walletAddress: cleanAddress,
            role: dbUser.role,
          },
        });
      }
    ),
  },
});

export const auth = betterAuth({
  baseURL: getBaseURL(),
  secret: process.env.BETTER_AUTH_SECRET || "zas2ch3BUrXV5XTQ64BVhXc2bctAKers",
  trustedOrigins: TRUSTED_ORIGINS,

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "STUDENT",
      },
    }
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "github"],
      requireLocalEmailVerified: false,
    },
    storeStateStrategy: "cookie",
    skipStateCookieCheck: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        await sendEmail({
          to: email,
          subject: "Your verification code",
          html: `<p>Your verification code is: <strong>${otp}</strong></p>`,
        });
      },
    }),
    walletAuthPlugin(),
  ],
  advanced: {
    crossSubDomainCookies: {
      // In production share cookies across ethshala.com and www.ethshala.com
      enabled: (process.env.NODE_ENV as string) === "production",
      domain: "ethshala.com",
    },
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: (process.env.NODE_ENV as string) === "production",
    },
  },
  onAPIError: {
    errorURL: "/sign-in",
    onError: (error) => {
      console.error("[Better Auth API Error]:", (error as any)?.message || error);
    }
  },
  logger: {
    level: "debug",
    disabled: false,
  }
});

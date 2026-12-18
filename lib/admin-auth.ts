import { createHmac, timingSafeEqual } from "crypto";

export const COOKIE_NAME = "joy_admin_session";

export function verifyAdminToken(value?: string): boolean {
  try {
    if (!value) return false;

    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret) return false;

    const parts = value.split(".");
    if (parts.length !== 2) return false;

    const [token, signature] = parts;

    if (!/^[a-f0-9]{64}$/.test(token)) return false;
    if (!/^[a-f0-9]{64}$/.test(signature)) return false;

    const expected = createHmac("sha256", secret)
      .update(token)
      .digest("hex");

    return timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expected, "hex")
    );
  } catch {
    return false;
  }
}

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "rent-payment-secret-change-in-production";

export type TokenPayload = {
  userId: string;
  role: "admin" | "member";
};

export function generateToken(userId: string, role: "admin" | "member"): string {
  return jwt.sign(
    { userId, role } as TokenPayload,
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

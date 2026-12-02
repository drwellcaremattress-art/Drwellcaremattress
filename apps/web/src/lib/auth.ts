import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";

export async function authenticateUser(identifier: string, password: string) {
  const cleanIdentifier = (identifier || "").trim();
  if (!cleanIdentifier || !password) return null;

  await connectDB();

  const escaped = cleanIdentifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const digits = cleanIdentifier.replace(/\D/g, "");
  const orConditions: any[] = [
    { email: cleanIdentifier.toLowerCase() },
    { email: new RegExp(`^${escaped}$`, "i") },
    { phone: cleanIdentifier },
  ];

  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    orConditions.push({ phone: new RegExp(`${last10}$`) });
  }

  const user = await User.findOne({ $or: orConditions });
  if (!user || !user.passwordHash) return null;

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) return null;

  const id = user._id.toString();
  const token = jwt.sign({ id }, process.env.JWT_SECRET || "secret", {
    expiresIn: "30d",
  });

  return {
    id,
    _id: id,
    name: user.name,
    email: user.email,
    role: user.role || "user",
    token,
  };
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || "drwellcare_super_secret_key",
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "mock-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "mock-client-secret",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          // Direct DB auth avoids fragile self-fetch failures in production
          return await authenticateUser(credentials.email, credentials.password);
        } catch (error) {
          console.error("Auth Error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.accessToken = (user as any).token;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session as any).accessToken = token.accessToken;
        (session.user as any).id = token.id || token.sub;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
};

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { hashPassword, verifyPassword } from "./password";
import { prisma } from "./prisma";
import { loginSchema } from "./validations";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60
  },
  jwt: {
    maxAge: 24 * 60 * 60
  },
  pages: {
    signIn: "/login"
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() }
        });

        if (!user) return null;

        const result = await verifyPassword(password, user.password);
        if (!result.valid) return null;

        // Rehash legacy bcrypt hashes to Argon2id on successful login.
        // This migrates existing users transparently without resetting passwords.
        if (result.needsRehash) {
          try {
            const newHash = await hashPassword(password);
            await prisma.user.update({
              where: { id: user.id },
              data: { password: newHash }
            });
          } catch {
            // Do not block login if the rehash update fails.
          }
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.avatar = user.avatar;
        token.refreshedAt = Date.now();
        return token;
      }
      // Refresh role, name and avatar at most every 30 seconds so database-side
      // changes reach an active session without waiting for a new sign-in.
      const userId = token.id as string | undefined;
      const refreshedAt = Number(token.refreshedAt ?? 0);
      if (userId && Date.now() - refreshedAt > 30_000) {
        try {
          const current = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true, name: true, avatar: true, email: true }
          });
          if (current) {
            token.role = current.role;
            token.name = current.name;
            token.avatar = current.avatar;
            token.email = current.email;
          }
        } catch {
          // Keep the existing claims if the lookup fails.
        }
        token.refreshedAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        // The JWT callback always sets these on sign-in. The fallbacks keep the
        // session well-typed and least-privileged if a token is malformed.
        session.user.id = token.id ?? "";
        session.user.role = token.role ?? "USER";
        session.user.avatar = token.avatar ?? null;
      }
      return session;
    }
  }
});
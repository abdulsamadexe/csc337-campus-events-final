import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
export const auth: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 28800 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const r = await fetch(process.env.API_BASE_URL + "/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
          cache: "no-store",
        });
        if (!r.ok) return null;
        const { user, accessToken } = await r.json();
        return { ...user, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) Object.assign(token, user);
      return token;
    },
    session({ session, token }) {
      return {
        ...session,
        user: { ...session.user, role: token.role },
        accessToken: token.accessToken,
      };
    },
  },
};

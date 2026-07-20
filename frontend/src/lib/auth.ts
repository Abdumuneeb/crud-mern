import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { api } from "@/lib/api";

export const authOptions: AuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name: "luxecart.session-token.v2",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  pages: { signIn: "/" },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const response = await api.login({
          email: credentials.email,
          password: credentials.password,
        });

        if (!response.user || !response.token) return null;
        return {
          id: response.user._id,
          name: response.user.name,
          email: response.user.email,
          phone: response.user.phone,
          role: response.user.role,
          accessToken: response.token,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.phone = user.phone;
        token.role = user.role;
      } else if (!token.role && token.accessToken) {
        try {
          const response = await api.profile(token.accessToken);
          token.role = response.user?.role;
          token.phone = response.user?.phone;
        } catch {
          // The API will enforce authorization if this existing token is no longer valid.
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      if (session.user) {
        session.user.id = token.sub;
        session.user.phone = token.phone;
        session.user.role = token.role;
      }
      return session;
    },
  },
};

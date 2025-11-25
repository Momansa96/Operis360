import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },
  pages: {
    signIn: "/login",
  },
  cookies: {
    sessionToken: {
      name: `${process.env.NODE_ENV === 'production' ? '__Secure-' : ''}authjs.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email as string,
          },
        });

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          subscriptionStatus: user.subscriptionStatus,
          subscriptionPlan: user.subscriptionPlan,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.subscriptionStatus = user.subscriptionStatus;
        token.subscriptionPlan = user.subscriptionPlan;
        token.lastChecked = Date.now();
      }

      // Rafraîchir les données d'abonnement depuis la DB toutes les 5 minutes
      // Cela permet de synchroniser le statut si l'admin l'a changé, sans surcharger la DB
      const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes en millisecondes
      const shouldRefresh = !token.lastChecked || (Date.now() - (token.lastChecked as number)) > REFRESH_INTERVAL;

      if (token.id && shouldRefresh) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: {
              subscriptionStatus: true,
              subscriptionPlan: true,
              subscriptionExpiry: true,
              role: true,
            },
          });
          if (dbUser) {
            token.subscriptionStatus = dbUser.subscriptionStatus;
            token.subscriptionPlan = dbUser.subscriptionPlan;
            token.subscriptionExpiry = dbUser.subscriptionExpiry;
            token.role = dbUser.role;
            token.lastChecked = Date.now();
          }
        } catch (error) {
          console.error('Erreur lors du rafraîchissement du token:', error);
          // En cas d'erreur DB, on garde les anciennes valeurs
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.subscriptionStatus = token.subscriptionStatus as string;
        session.user.subscriptionPlan = token.subscriptionPlan as string | null;
        session.user.subscriptionExpiry = token.subscriptionExpiry as Date | null;
      }
      return session;
    },
  },
});
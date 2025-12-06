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

        // Empêcher la connexion des comptes commerciaux
        if (user.role === 'commercial') {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        console.log('🔐 User login:', {
          email: user.email,
          subscriptionStatus: user.subscriptionStatus,
          subscriptionPlan: user.subscriptionPlan,
          subscriptionExpiry: user.subscriptionExpiry,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isAffiliate: user.isAffiliate,
          subscriptionStatus: user.subscriptionStatus,
          subscriptionPlan: user.subscriptionPlan,
          subscriptionExpiry: user.subscriptionExpiry,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.isAffiliate = user.isAffiliate;
        token.subscriptionStatus = user.subscriptionStatus;
        token.subscriptionPlan = user.subscriptionPlan;
        token.lastChecked = Date.now();
      }

      // Si trigger === 'update', rafraîchir immédiatement depuis la DB
      const forceRefresh = trigger === 'update';

      // Rafraîchir les données d'abonnement depuis la DB toutes les 1 minute
      // Cela permet de synchroniser le statut si l'admin l'a changé, sans surcharger la DB
      const REFRESH_INTERVAL = 1 * 60 * 1000; // 1 minute en millisecondes
      const shouldRefresh = forceRefresh || !token.lastChecked || (Date.now() - (token.lastChecked as number)) > REFRESH_INTERVAL;

      if (token.id && shouldRefresh) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: {
              subscriptionStatus: true,
              subscriptionPlan: true,
              subscriptionExpiry: true,
              role: true,
              isAffiliate: true,
            },
          });
          if (dbUser) {
            token.subscriptionStatus = dbUser.subscriptionStatus;
            token.subscriptionPlan = dbUser.subscriptionPlan;
            token.subscriptionExpiry = dbUser.subscriptionExpiry;
            token.role = dbUser.role;
            token.isAffiliate = dbUser.isAffiliate;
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
        session.user.isAffiliate = token.isAffiliate as boolean;
        session.user.subscriptionStatus = token.subscriptionStatus as string;
        session.user.subscriptionPlan = token.subscriptionPlan as string | null;
        session.user.subscriptionExpiry = token.subscriptionExpiry as Date | null;
      }
      return session;
    },
  },
});
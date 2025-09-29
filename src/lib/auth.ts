import { NextAuthOptions } from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { PrismaClient } from '@prisma/client';
import GitHubProvider from 'next-auth/providers/github';

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      profile(profile) {
        return {
          id: profile.id.toString(),
          name: profile.name || profile.login,
          email: profile.email,
          image: profile.avatar_url,
          username: profile.login,
        };
      },
    }),
  ],
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  callbacks: {
    async jwt({ token, user, account, profile }) {
      if (account && profile) {
        token.username = (profile as any).login;
      }
      return token;
    },
    async session({ session, token, user }) {
      if (token?.username) {
        (session.user as any).username = token.username;
      }
      if (user?.id) {
        (session.user as any).id = user.id;
      }
      return session;
    },
  },
  session: {
    strategy: 'database',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// Enhanced session type
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      username?: string;
    };
  }

  interface User {
    username?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    username?: string;
  }
}

// Auth utility functions
export async function getCurrentUser(req?: Request) {
  try {
    const { getServerSession } = await import('next-auth/next');
    const session = await getServerSession(authOptions);
    return session?.user || null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

export function createAuthMiddleware() {
  return async (req: Request) => {
    const user = await getCurrentUser(req);
    if (!user) {
      return new Response('Unauthorized', { status: 401 });
    }
    return null; // Continue if authenticated
  };
}
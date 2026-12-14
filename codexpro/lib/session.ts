export type Session = {
  user: {
    id: string;
    email: string;
  };
};

/**
 * Placeholder auth adapter. Returns null until a real auth provider
 * (e.g. NextAuth/Clerk) is wired in; API routes treat null as 401.
 */
export async function getSession(): Promise<Session | null> {
  return null;
}

import React, { useEffect, useRef } from 'react';
import { useUser, useClerk, useAuth, SignInButton } from '@clerk/react';
import { clerkSyncApi } from '../api';
import type { User } from '../types';

export const hasClerk = Boolean(
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ||
  (import.meta.env as any).NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
);

interface ClerkListenerProps {
  hasUser: boolean;
  onAuthSuccess: (user: User, token: string) => void;
}

export const ClerkListener: React.FC<ClerkListenerProps> = ({ hasUser, onAuthSuccess }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const isSyncing = useRef(false);

  useEffect(() => {
    if (isLoaded && isSignedIn && user && !hasUser && !isSyncing.current) {
      isSyncing.current = true;
      const email = user.primaryEmailAddress?.emailAddress || `${user.id}@clerk.user`;
      const name = user.fullName || user.firstName || 'Athlete';
      const avatarUrl = user.imageUrl || '';

      getToken()
        .then((clerkToken) =>
          clerkSyncApi({
            clerkId: user.id,
            email,
            name,
            avatarUrl,
            clerkToken: clerkToken || undefined
          })
        )
        .then((res) => {
          onAuthSuccess(res.user, res.token);
        })
        .catch((err) => {
          console.error('Clerk auto-sync error:', err);
          isSyncing.current = false;
        });
    }
  }, [isLoaded, isSignedIn, user, hasUser, onAuthSuccess, getToken]);

  return null;
};

export const ClerkSignInButton: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <SignInButton mode="modal">
      {children}
    </SignInButton>
  );
};

export const useClerkSignOut = () => {
  try {
    const { signOut } = useClerk();
    return signOut;
  } catch {
    return async () => {};
  }
};

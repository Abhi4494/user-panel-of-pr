import { useEffect } from 'react';
import { authFetch } from '@/features/auth/api/authFetch';
import { navigate } from '@/router';

/**
 * Login and registration are for people who are not signed in: a signed-in user who opens them (a bookmark, the back button) goes to the
 * dashboard instead. The session is checked with `GET /api/v1/user-panel/profile`; `authFetch` renews an expired session once, so a user whose
 * refresh cookie is still valid counts as signed in. Any failure (no session, network error) leaves the form on screen.
 */
export function useRedirectWhenSignedIn(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    authFetch('/api/v1/user-panel/profile')
      .then((response) => {
        if (cancelled || !response.ok) return;
        const returnUrl = new URLSearchParams(window.location.search).get('ReturnUrl') ?? '';
        navigate(returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/dashboard/index');
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [enabled]);
}

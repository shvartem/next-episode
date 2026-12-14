import type {Session} from '#/shared/auth.ts';

export function toSession(email: string, token: string): Session {
    const isAdmin = email.toLowerCase().includes('admin');

    return {email, token, canReadAnalytics: isAdmin, canManageFeatureFlags: isAdmin};
}

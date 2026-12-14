export interface Session {
    email: string;
    token: string;
    canReadAnalytics: boolean;
    canManageFeatureFlags: boolean;
}

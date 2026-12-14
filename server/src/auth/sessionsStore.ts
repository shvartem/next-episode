const sessions = new Map<string, string>();

export const sessionsStore = {
    getEmail(token: string): string | undefined {
        return sessions.get(token);
    },

    setEmail(token: string, email: string | undefined): void {
        if (email === undefined) {
            sessions.delete(token);

            return;
        }

        sessions.set(token, email);
    },
};

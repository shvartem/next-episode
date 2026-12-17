import {create} from 'zustand';
import type {Session} from '#/shared/auth';

export interface SessionState {
    session: Session | null;
    isRestoringSession: boolean;
}

export const useSessionStore = create<SessionState>(() => ({
    session: null,
    isRestoringSession: true,
}));

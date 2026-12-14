import type {Session} from '../../../../shared/auth.ts';
import {sessionsStore} from '../sessionsStore.ts';
import {toSession} from '../utils/toSession.ts';

export function getSession(token: string): Session | null {
    const email = sessionsStore.getEmail(token);

    return email === undefined ? null : toSession(email, token);
}

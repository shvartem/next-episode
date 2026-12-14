import {randomUUID} from 'node:crypto';
import type {Session} from '../../../../shared/auth.ts';
import {sessionsStore} from '../sessionsStore.ts';
import {toSession} from '../utils/toSession.ts';

export function createSession(email: string): Session {
    const token = randomUUID();
    sessionsStore.setEmail(token, email);

    return toSession(email, token);
}

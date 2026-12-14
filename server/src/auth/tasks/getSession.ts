import type {Session} from '../../../../shared/auth.ts';
import {sessionsStore} from '../sessionsStore.ts';

export function getSession(token: string): Session | null {
    const email = sessionsStore.getEmail(token);

    return email === undefined ? null : {email, token};
}

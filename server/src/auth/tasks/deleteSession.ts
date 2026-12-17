import {sessionsStore} from '../sessionsStore.ts';

export function deleteSession(token: string): void {
    sessionsStore.setEmail(token, undefined);
}

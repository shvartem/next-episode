import {createHmac, randomBytes} from 'node:crypto';
import type {Request} from 'express';
import {getSession} from '../auth/sessions.ts';

// Ключ живёт столько же, сколько события в памяти сервера.
const key = randomBytes(32);

export function getUserId(req: Request): string | null {
    const session = getSession(req);

    return session ? createHmac('sha256', key).update(session.email).digest('hex') : null;
}

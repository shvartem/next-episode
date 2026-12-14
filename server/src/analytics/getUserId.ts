import {createHmac, randomBytes} from 'node:crypto';
import type {Request} from 'express';
import {getRequestSession} from '../auth/getRequestSession.ts';

// Ключ живёт столько же, сколько события в памяти сервера.
const key = randomBytes(32);

export function getUserId(req: Request): string | null {
    const session = getRequestSession(req);

    return session ? createHmac('sha256', key).update(session.email).digest('hex') : null;
}

import type {Request} from 'express';
import type {Session} from '../../../shared/auth.ts';
import {getBearerToken} from './utils/getBearerToken.ts';
import {getSession} from './tasks/getSession.ts';

export function getRequestSession(req: Pick<Request, 'get'>): Session | null {
    const token = getBearerToken(req);

    return token ? getSession(token) : null;
}

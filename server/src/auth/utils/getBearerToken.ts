import type {Request} from 'express';

export function getBearerToken(req: Pick<Request, 'get'>): string | undefined {
    return req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
}

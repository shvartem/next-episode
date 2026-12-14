import type {RequestHandler} from 'express';

export const setCorsOrigin: RequestHandler = (_req, res, next) => {
    res.set('Access-Control-Allow-Origin', 'https://shvartem.github.io');
    next();
};

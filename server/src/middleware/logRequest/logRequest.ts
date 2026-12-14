import type {RequestHandler} from 'express';
import {log} from '../../lib/logger/log.ts';
import {getHttpLogLevel} from './utils/getHttpLogLevel.ts';
import {getRequestTarget} from './utils/getRequestTarget.ts';

export const logRequest: RequestHandler = (req, res, next) => {
    const started = performance.now();
    const target = getRequestTarget(req.path, req.query);

    res.once('close', () => {
        const duration = Math.round(performance.now() - started);
        const request = `${req.method} ${target}`;

        if (!res.writableFinished) {
            log('WARN', 'HTTP', `${request} | connection closed | ${duration} ms`);

            return;
        }

        const status = res.statusCode;
        const level = getHttpLogLevel(status);
        log(level, 'HTTP', `${request} | ${status} | ${duration} ms`);
    });

    next();
};

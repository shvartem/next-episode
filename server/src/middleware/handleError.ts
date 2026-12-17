import type {ErrorRequestHandler} from 'express';
import {log} from '../lib/logger/log.ts';

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) {
        next(error);

        return;
    }

    if (error instanceof Error && 'type' in error) {
        if (error.type === 'entity.parse.failed') {
            res.status(400).json({error: 'Invalid JSON'});

            return;
        }

        if (error.type === 'entity.too.large') {
            res.status(413).json({error: 'Payload too large'});

            return;
        }
    }

    if (error instanceof Error && 'status' in error && typeof error.status === 'number'
        && Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
        res.status(error.status).json({error: 'Invalid request'});

        return;
    }

    log('ERROR', 'API', error instanceof Error ? error.name : 'Unexpected error');
    res.status(500).json({error: 'Internal server error'});
};

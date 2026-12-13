import {analyticsRouter} from './analytics/analyticsRouter.ts';
import express from 'express';
import {authRouter} from './auth/authRouter.ts';
import {streamEvents} from './events/streamEvents.ts';
import {favoritesRouter} from './favorites/favoritesRouter.ts';
import {featureFlagsRouter} from './featureFlags/featureFlagsRouter.ts';
import {logRequest} from './logRequest.ts';
import {showsRouter} from './shows/showsRouter.ts';

export const app = express();

app.use(logRequest);

app.use('/api', (_req, res, next) => {
    res.set('Access-Control-Allow-Origin', 'https://shvartem.github.io');
    next();
}, showsRouter);

app.use('/api/analytics', analyticsRouter);

app.route('/api/events')
    .all((_req, res, next) => {
        res.set('Cache-Control', 'no-store');
        next();
    })
    .head((_req, res) => res.type('text/event-stream').end())
    .get(streamEvents);

app.use('/api/feature-flags', featureFlagsRouter);

app.use('/api/session', (req, res, next) => {
    if (req.method === 'OPTIONS' && req.get('Access-Control-Request-Method')) {
        res.set('Access-Control-Allow-Methods', 'GET, POST, DELETE');
        res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
        res.status(204).end();

        return;
    }

    next();
}, authRouter);

app.use('/api/favorites', (req, res, next) => {
    if (req.method === 'OPTIONS' && req.get('Access-Control-Request-Method')) {
        res.set('Access-Control-Allow-Methods', 'GET, PUT, DELETE');
        res.set('Access-Control-Allow-Headers', 'Authorization');
        res.status(204).end();

        return;
    }

    next();
}, favoritesRouter);

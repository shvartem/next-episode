import {Router} from 'express';
import {streamEvents} from './streamEvents.ts';

export const eventsRouter = Router();

eventsRouter.route('/')
    .all((_req, res, next) => {
        res.set('Cache-Control', 'no-store');
        next();
    })
    .head((_req, res) => res.type('text/event-stream').end())
    .get(streamEvents);

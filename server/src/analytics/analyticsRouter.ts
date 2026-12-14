import express from 'express';
import {createCorsPreflight} from '../middleware/cors/createCorsPreflight.ts';
import {getUserId} from './getUserId.ts';
import {analyticsStore} from './analyticsStore.ts';
import {isAnalyticsEvent} from './isAnalyticsEvent.ts';

export const analyticsRouter = express.Router();

analyticsRouter.options('/', createCorsPreflight({
    methods: ['POST'],
    headers: ['Authorization', 'Content-Type', 'X-Visitor-Id'],
    handlePlainOptions: true,
}));

analyticsRouter.post('/', express.json({limit: '2kb'}), (req, res) => {
    const visitorId = req.get('X-Visitor-Id') ?? null;
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!isAnalyticsEvent(req.body) || (visitorId !== null && !uuid.test(visitorId))) {
        res.sendStatus(400);

        return;
    }

    analyticsStore.add(req.body, {visitorId, userId: getUserId(req)});
    res.sendStatus(204);
});

if ((process.env.NODE_ENV ?? 'development') === 'development') {
    analyticsRouter.get('/', (_req, res) => {
        res.set('Cache-Control', 'no-store').json(analyticsStore.getAll());
    });
}

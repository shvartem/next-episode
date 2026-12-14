import express from 'express';
import {getRequestSession} from '../auth/getRequestSession.ts';
import {createCorsPreflight} from '../middleware/cors/createCorsPreflight.ts';
import {analyticsStore} from './analyticsStore.ts';
import {addAnalyticsEvent} from './tasks/addAnalyticsEvent.ts';
import {isAnalyticsEvent} from './utils/isAnalyticsEvent.ts';
import {isValidVisitorId} from './utils/isValidVisitorId.ts';

export const analyticsRouter = express.Router();

analyticsRouter.options('/', createCorsPreflight({
    methods: ['POST'],
    headers: ['Authorization', 'Content-Type', 'X-Visitor-Id'],
    handlePlainOptions: true,
}));

analyticsRouter.post('/', express.json({limit: '2kb'}), (req, res) => {
    const visitorId = req.get('X-Visitor-Id') ?? null;

    if (!isAnalyticsEvent(req.body) || !isValidVisitorId(visitorId)) {
        res.status(400).json({error: 'Invalid analytics event'});

        return;
    }

    const session = getRequestSession(req);
    addAnalyticsEvent(req.body, {visitorId, email: session?.email ?? null});
    res.sendStatus(204);
});

if ((process.env.NODE_ENV ?? 'development') === 'development') {
    analyticsRouter.get('/', (_req, res) => {
        res.set('Cache-Control', 'no-store').json(analyticsStore.getAll());
    });
}

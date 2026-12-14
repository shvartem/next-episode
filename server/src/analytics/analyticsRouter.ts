import express from 'express';
import {getRequestSession} from '../auth/getRequestSession.ts';
import {createCorsPreflight} from '../middleware/cors/createCorsPreflight.ts';
import {analyticsStore} from './analyticsStore.ts';
import {addAnalyticsEvent} from './tasks/addAnalyticsEvent.ts';
import {isAnalyticsEvent} from './utils/isAnalyticsEvent.ts';
import {isValidVisitorId} from './utils/isValidVisitorId.ts';

export const analyticsRouter = express.Router();

analyticsRouter.options('/', createCorsPreflight({
    methods: ['GET', 'POST'],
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

analyticsRouter.get('/', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const session = getRequestSession(req);

    if (!session) {
        res.status(401).json({error: 'Login required'});

        return;
    }

    if (!session.canReadAnalytics) {
        res.status(403).json({error: 'Access denied'});

        return;
    }

    res.json(analyticsStore.getAll());
});

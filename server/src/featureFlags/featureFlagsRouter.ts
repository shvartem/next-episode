import {Router} from 'express';
import {featureFlagsStore} from './featureFlagsStore.ts';
import {streamFeatureFlags} from './streamFeatureFlags.ts';

export const featureFlagsRouter = Router();

featureFlagsRouter.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

featureFlagsRouter.get('/', (_req, res) => {
    res.json(featureFlagsStore.readAll());
});

featureFlagsRouter.route('/events')
    .head((_req, res) => res.type('text/event-stream').end())
    .get(streamFeatureFlags);

featureFlagsRouter.route(['/set/:name', '/:name'])
    .head((_req, res) => res.set('Allow', 'GET').status(405).end())
    .get((req, res) => {
        if (req.get('Sec-Purpose') || req.get('Purpose')) {
            res.status(403).json({error: 'Feature flag writes are disabled for speculative requests'});

            return;
        }

        const {name} = req.params;
        const {enabled} = req.query;

        if (enabled !== 'true' && enabled !== 'false') {
            res.status(400).json({error: 'Expected enabled=true or enabled=false'});

            return;
        }

        const value = enabled === 'true';

        if (typeof name !== 'string' || !featureFlagsStore.set(name, value)) {
            res.status(404).json({error: 'Unknown feature flag'});

            return;
        }

        res.json({name, enabled: value});
    });

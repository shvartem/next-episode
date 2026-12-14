import {Router} from 'express';
import {featureFlagsStore} from './featureFlagsStore.ts';
import {setFeatureFlag} from './tasks/setFeatureFlag.ts';
import {parseEnabled} from './utils/parseEnabled.ts';

export const featureFlagsRouter = Router();

featureFlagsRouter.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

featureFlagsRouter.get('/', (_req, res) => {
    res.json(featureFlagsStore.readAll());
});

featureFlagsRouter.route(['/set/:name', '/:name'])
    .head((_req, res) => res.set('Allow', 'GET').status(405).end())
    .get<{name: string}>((req, res) => {
        if (req.get('Sec-Purpose') || req.get('Purpose')) {
            res.status(403).json({error: 'Feature flag writes are disabled for speculative requests'});

            return;
        }

        const {name} = req.params;
        const enabled = parseEnabled(req.query.enabled);

        if (enabled === null) {
            res.status(400).json({error: 'Expected enabled=true or enabled=false'});

            return;
        }

        const flagExists = setFeatureFlag(name, enabled);

        if (!flagExists) {
            res.status(404).json({error: 'Unknown feature flag'});

            return;
        }

        res.json({name, enabled});
    });

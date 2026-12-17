import {analyticsRouter} from './analytics/analyticsRouter.ts';
import express from 'express';
import {authRouter} from './auth/authRouter.ts';
import {eventsRouter} from './events/eventsRouter.ts';
import {favoritesRouter} from './favorites/favoritesRouter.ts';
import {featureFlagsRouter} from './featureFlags/featureFlagsRouter.ts';
import {setCorsOrigin} from './middleware/cors/setCorsOrigin.ts';
import {handleError} from './middleware/handleError.ts';
import {logRequest} from './middleware/logRequest/logRequest.ts';
import {showsRouter} from './shows/showsRouter.ts';

export const app = express();

app.use(logRequest);
app.use('/api', setCorsOrigin);

app.use('/api/shows', showsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/events', eventsRouter);
app.use('/api/feature-flags', featureFlagsRouter);
app.use('/api/session', authRouter);
app.use('/api/favorites', favoritesRouter);

app.use('/api', (_req, res) => {
    res.status(404).json({error: 'Not found'});
});

app.use(handleError);

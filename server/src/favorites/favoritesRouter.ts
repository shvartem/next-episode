import {Router} from 'express';
import {TvMazeError} from '../lib/tvmaze/index.ts';
import {createCorsPreflight} from '../middleware/cors/createCorsPreflight.ts';
import {getRequestSession} from '../auth/getRequestSession.ts';
import type {FavoriteResult, FavoritesResult} from '../../../shared/favorites.ts';
import {favoritesPresenter} from './favoritesPresenter.ts';
import {parsePositiveInteger} from '../lib/numbers/parsePositiveInteger.ts';

interface OwnerLocals {
    ownerId: string;
}

export const favoritesRouter = Router();

favoritesRouter.use(createCorsPreflight({
    methods: ['GET', 'PUT', 'DELETE'],
    headers: ['Authorization'],
}));

favoritesRouter.use<unknown, unknown, unknown, unknown, OwnerLocals>((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const session = getRequestSession(req);

    if (!session) {
        res.status(401).json({error: 'Login required'});

        return;
    }

    res.locals.ownerId = session.email;
    next();
});

favoritesRouter.param('showId', (_req, res, next, value: string) => {
    const showId = parsePositiveInteger(value);

    if (showId === null) {
        res.status(400).json({error: 'Invalid show ID'});

        return;
    }

    res.locals.showId = showId;
    next();
});

favoritesRouter.get<unknown, FavoritesResult, unknown, unknown, OwnerLocals>('/', (_req, res) => {
    res.json(favoritesPresenter.list(res.locals.ownerId));
});

interface ShowLocals extends OwnerLocals {
    showId: number;
}

type MutationResult = FavoriteResult | {error: string};

favoritesRouter.put<unknown, MutationResult, unknown, unknown, ShowLocals>('/:showId', async (_req, res) => {
    const {ownerId, showId} = res.locals;

    try {
        const result = await favoritesPresenter.add(ownerId, showId);

        if (result === null) {
            res.status(404).json({error: 'Show not found'});

            return;
        }

        res.status(result.created ? 201 : 200).json({item: result.item});
    } catch (error) {
        if (!(error instanceof TvMazeError)) {
            throw error;
        }

        res.status(502).json({error: 'Unable to load show'});
    }
});

favoritesRouter.delete<unknown, never, unknown, unknown, ShowLocals>('/:showId', (_req, res) => {
    favoritesPresenter.remove(res.locals.ownerId, res.locals.showId);
    res.status(204).end();
});

import {Router} from 'express';
import {presentShows} from './showsPresenter.ts';
import {parseSearchQuery} from './utils/parseSearchQuery.ts';

export const showsRouter = Router();

showsRouter.get('/shows', async (req, res) => {
    const query = parseSearchQuery(req.query);

    if (query === null) {
        res.status(400).json({error: 'Invalid search parameters'});

        return;
    }

    try {
        res.json(await presentShows(query));
    } catch {
        res.status(502).json({error: 'Unable to load shows'});
    }
});

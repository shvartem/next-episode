import {json, Router} from 'express';
import {createCorsPreflight} from '../middleware/cors/createCorsPreflight.ts';
import {getBearerToken} from './utils/getBearerToken.ts';
import {getRequestSession} from './getRequestSession.ts';
import {parseEmail} from './utils/parseEmail.ts';
import {createSession} from './tasks/createSession.ts';
import {deleteSession} from './tasks/deleteSession.ts';

export const authRouter = Router();

authRouter.use(createCorsPreflight({
    methods: ['GET', 'POST', 'DELETE'],
    headers: ['Authorization', 'Content-Type'],
}));

authRouter.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

authRouter.post('/', json(), (req, res) => {
    const email = parseEmail(req.body?.email);

    if (email === null) {
        res.status(400).json({error: 'Invalid email'});

        return;
    }

    res.json(createSession(email));
});

authRouter.get('/', (req, res) => {
    const session = getRequestSession(req);

    if (!session) {
        res.status(401).json({error: 'Login required'});

        return;
    }

    res.json(session);
});

authRouter.delete('/', (req, res) => {
    const token = getBearerToken(req);

    if (token) {
        deleteSession(token);
    }

    res.json(null);
});

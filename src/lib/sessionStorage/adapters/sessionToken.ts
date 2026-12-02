import {storage} from '../core/storage';

const SESSION_TOKEN_KEY = 'next-episode:session';

export const sessionTokenStorage = {
    get: () => storage.get(SESSION_TOKEN_KEY),
    set: (token: string) => storage.set(SESSION_TOKEN_KEY, token),
    remove: () => storage.remove(SESSION_TOKEN_KEY),
};

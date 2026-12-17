import {matchPath, parsePath} from 'react-router';

export const getRedirectTo = (returnTo: unknown) => {
    const pathname = typeof returnTo === 'string' ? parsePath(returnTo).pathname : undefined;

    return typeof returnTo === 'string' &&
        pathname?.startsWith('/') &&
        !pathname.startsWith('//') &&
        !pathname.includes('\\') &&
        !matchPath('/login', pathname)
            ? returnTo
            : '/';
};

import {matchPath} from 'react-router';

export function getScreen(pathname: string) {
    if (matchPath('/', pathname)) {
        return 'search';
    }

    if (matchPath('/favorites', pathname)) {
        return 'favorites';
    }

    return matchPath('/login', pathname) ? 'login' : 'not_found';
}

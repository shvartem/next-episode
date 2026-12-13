import type {SearchQuery} from '../../../../../shared/shows';

export const buildSearchParams = (params: URLSearchParams, next: SearchQuery) => {
    const nextParams = new URLSearchParams(params);

    if (next.q) {
        nextParams.set('q', next.q);
    } else {
        nextParams.delete('q');
    }

    if (next.genre) {
        nextParams.set('genre', next.genre);
    } else {
        nextParams.delete('genre');
    }

    if (next.page > 1) {
        nextParams.set('page', String(next.page));
    } else {
        nextParams.delete('page');
    }

    return nextParams;
};

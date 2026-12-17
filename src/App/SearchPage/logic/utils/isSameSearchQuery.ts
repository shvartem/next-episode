import type {SearchQuery} from '#/shared/shows';

export const isSameSearchQuery = (left: SearchQuery, right: SearchQuery) =>
    left.q === right.q && left.genre === right.genre && left.page === right.page;

import type {Show} from '../../../../../shared/shows.ts';

const PAGE_SIZE = 3;

export function paginateShows(shows: readonly Show[], requestedPage: number) {
    const pagesCount = Math.ceil(shows.length / PAGE_SIZE);
    const page = Math.min(requestedPage, Math.max(1, pagesCount));
    const items = shows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return {items, page, pagesCount};
}

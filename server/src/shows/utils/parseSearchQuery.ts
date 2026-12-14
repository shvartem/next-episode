import type {SearchQuery} from '../../../../shared/shows.ts';
import {parsePositiveInteger} from '../../lib/numbers/parsePositiveInteger.ts';

export function parseSearchQuery(query: Record<string, unknown>): SearchQuery | null {
    const {q, genre, page = '1'} = query;
    const search = typeof q === 'string' ? q.trim() : '';
    const pageNumber = parsePositiveInteger(page);

    if (!search || pageNumber === null || (genre !== undefined && typeof genre !== 'string')) {
        return null;
    }

    return {q: search, genre: genre ?? null, page: pageNumber};
}

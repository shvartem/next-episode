import type {SearchQuery, SearchResult} from '../../../shared/shows.ts';
import {searchShows} from './tasks/searchShows/index.ts';
import {formatGenres} from './utils/formatGenres.ts';

export async function presentShows(query: SearchQuery): Promise<SearchResult> {
    const {counts, ...page} = await searchShows(query);

    return {...page, genres: formatGenres(counts)};
}

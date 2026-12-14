import type {Show} from '../../../../shared/shows.ts';
import {getCachedSearch} from './searchCache.ts';
import type {TvMazeSearchResult} from './types.ts';
import {fetchTvMaze} from './utils/fetchTvMaze.ts';
import {toShow} from './utils/toShow.ts';

async function fetchShows(url: URL): Promise<Show[]> {
    const response = await fetchTvMaze(url);
    const data = await response.json() as TvMazeSearchResult[];

    return data.map(({show}) => toShow(show));
}

export function searchTvMaze(query: string): Promise<Show[]> {
    const url = new URL('https://api.tvmaze.com/search/shows');
    url.searchParams.set('q', query.trim());

    return getCachedSearch(url, fetchShows);
}

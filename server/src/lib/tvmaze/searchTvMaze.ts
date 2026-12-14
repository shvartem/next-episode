import type {Show} from '../../../../shared/shows.ts';
import {getCachedSearch} from './searchCache.ts';
import {TvMazeError} from './TvMazeError.ts';
import {fetchTvMaze} from './utils/fetchTvMaze.ts';
import {toShow} from './utils/toShow.ts';

async function fetchShows(url: URL): Promise<Show[]> {
    const data = await fetchTvMaze(url);

    if (!Array.isArray(data)) {
        throw new TvMazeError('TVmaze returned invalid search results');
    }

    return data.map(item => toShow(item?.show));
}

export function searchTvMaze(query: string): Promise<Show[]> {
    const url = new URL('https://api.tvmaze.com/search/shows');
    url.searchParams.set('q', query.trim());

    return getCachedSearch(url, fetchShows);
}

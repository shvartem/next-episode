import type {Show} from '../../../../shared/shows.ts';
import type {TvMazeShow} from './types.ts';
import {fetchTvMaze} from './utils/fetchTvMaze.ts';
import {toShow} from './utils/toShow.ts';

export async function getTvMazeShow(showId: number): Promise<Show | null> {
    const response = await fetchTvMaze(`https://api.tvmaze.com/shows/${showId}`, {allowNotFound: true});

    if (response.status === 404) {
        return null;
    }

    const show = toShow(await response.json() as TvMazeShow);

    if (show.id !== showId) {
        throw new Error('TVmaze returned invalid show data');
    }

    return show;
}

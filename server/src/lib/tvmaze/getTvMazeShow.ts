import type {Show} from '../../../../shared/shows.ts';
import {TvMazeError} from './TvMazeError.ts';
import {fetchTvMaze} from './utils/fetchTvMaze.ts';
import {toShow} from './utils/toShow.ts';

export async function getTvMazeShow(showId: number): Promise<Show | null> {
    const data = await fetchTvMaze(`https://api.tvmaze.com/shows/${showId}`, {allowNotFound: true});

    if (data === undefined) {
        return null;
    }

    const show = toShow(data);

    if (show.id !== showId) {
        throw new TvMazeError('TVmaze returned invalid show data');
    }

    return show;
}

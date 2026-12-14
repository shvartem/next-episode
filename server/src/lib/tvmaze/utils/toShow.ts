import {TvMazeError} from '../TvMazeError.ts';
import type {Show} from '../../../../../shared/shows.ts';
import type {TvMazeShow} from '../types.ts';
import {isValidShow} from './isValidShow.ts';

export function toShow(value: unknown): Show {
    if (!value || typeof value !== 'object') {
        throw new TvMazeError('TVmaze returned invalid show data');
    }

    const show = value as TvMazeShow;
    const result = {
        id: show.id,
        name: show.name,
        genres: show.genres,
        url: show.url,
        posterUrl: show.image?.medium ?? null,
        rating: show.rating?.average,
        premiered: show.premiered,
        status: show.status,
        type: show.type,
        language: show.language,
        channel: (show.network ?? show.webChannel)?.name ?? null,
        premiereCountry: show.network?.country?.name ?? show.webChannel?.country?.name ?? show.dvdCountry?.name ?? null,
        summary: show.summary,
    };

    if (!isValidShow(result)) {
        throw new TvMazeError('TVmaze returned invalid show data');
    }

    return result;
}

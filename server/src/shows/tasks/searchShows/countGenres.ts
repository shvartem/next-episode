import type {Show} from '../../../../../shared/shows.ts';

export function countGenres(shows: readonly Show[]): Map<string, number> {
    const counts = new Map<string, number>();

    for (const show of shows) {
        for (const genre of show.genres) {
            counts.set(genre, (counts.get(genre) ?? 0) + 1);
        }
    }

    return counts;
}

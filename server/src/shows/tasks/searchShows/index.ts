import type {SearchQuery} from '../../../../../shared/shows.ts';
import {searchTvMaze} from '../../../lib/tvmaze/index.ts';
import {countGenres} from './countGenres.ts';
import {paginateShows} from './paginateShows.ts';

export async function searchShows({q, genre, page}: SearchQuery) {
    const shows = await searchTvMaze(q);
    const counts = countGenres(shows);
    const filtered = genre === null ? shows : shows.filter(show => show.genres.includes(genre));
    const sorted = filtered.toSorted((a, b) => a.name.localeCompare(b.name));

    return {...paginateShows(sorted, page), counts, totalCount: shows.length};
}

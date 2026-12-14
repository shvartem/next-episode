import type {SearchResult} from '../../../../shared/shows.ts';

export function formatGenres(counts: ReadonlyMap<string, number>): SearchResult['genres'] {
    return [...counts].map(([name, count]) => ({name, count}))
        .toSorted((a, b) => a.name.localeCompare(b.name));
}

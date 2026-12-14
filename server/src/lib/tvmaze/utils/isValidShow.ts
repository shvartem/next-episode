import type {Show} from '../../../../../shared/shows.ts';

export function isValidShow(show: Show): boolean {
    const requiredStrings = [show.name, show.url, show.status, show.type];
    const optionalStrings = [
        show.posterUrl, show.premiered, show.language, show.channel, show.premiereCountry, show.summary,
    ];

    return Number.isSafeInteger(show.id) && show.id > 0
        && requiredStrings.every(value => typeof value === 'string')
        && optionalStrings.every(value => value === null || typeof value === 'string')
        && Array.isArray(show.genres) && show.genres.every(genre => typeof genre === 'string')
        && (show.rating === null || Number.isFinite(show.rating));
}

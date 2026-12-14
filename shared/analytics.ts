const isCount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

const isPositiveInteger = (value: unknown): value is number => isCount(value) && value > 0;

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

const isGenre = (value: unknown): value is string | null =>
    value === null || (typeof value === 'string' && /^[\p{L} &-]{1,50}$/u.test(value));

function oneOf<const T extends string>(...options: T[]) {
    return (value: unknown): value is T => options.some(option => option === value);
}

const screen = oneOf('search', 'favorites');
const design = oneOf('new', 'legacy');
const favorite = {showId: isPositiveInteger, action: oneOf('add', 'remove')};

export const eventProperties = {
    page_viewed: {screen: oneOf('search', 'favorites', 'login', 'not_found')},
    input_edited: {field: oneOf('search', 'email'), empty: isBoolean},
    search_started: {page: isPositiveInteger},
    search_completed: {page: isPositiveInteger, totalCount: isCount},
    search_failed: {page: isPositiveInteger, reason: oneOf('network', 'request')},
    genre_changed: {from: isGenre, to: isGenre},
    pagination_changed: {from: isPositiveInteger, to: isPositiveInteger, via: oneOf('previous', 'next', 'number')},
    show_link_clicked: {showId: isPositiveInteger, screen, design},
    favorite_clicked: {...favorite, screen, requiresLogin: isBoolean},
    favorite_updated: favorite,
    favorite_update_failed: favorite,
    login_submitted: {},
    login_succeeded: {},
    login_failed: {},
    logout_clicked: {},
    logout_succeeded: {},
    logout_failed: {},
    settings_opened: {},
    settings_closed: {},
    card_design_changed: {design},
    card_design_failed: {design},
};

type Schema = typeof eventProperties;
type CheckedValue<T> = T extends (value: unknown) => value is infer V ? V : never;

export type AnalyticsEvent = {
    [Name in keyof Schema]: {
        name: Name;
        properties: {[Key in keyof Schema[Name]]: CheckedValue<Schema[Name][Key]>};
    }
}[keyof Schema];

export type StoredAnalyticsEvent = AnalyticsEvent & {
    userId: string | null;
    visitorId: string | null;
    timestamp: string;
};

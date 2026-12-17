import {track} from '~/lib/analytics';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';
import type {FavoriteTaskResult, FavoriteUpdateResult} from '../types';
import {addFavorite} from './addFavorite';
import {isCurrentSession} from './isCurrentSession';
import {removeFavorite} from './removeFavorite';

export async function toggleFavorite(showId: number): Promise<FavoriteTaskResult> {
    const token = useSessionStore.getState().session?.token;
    const items = useFavoritesStore.getState().items;

    if (!token || items === null) {
        return [null, 'skipped'];
    }

    const isFavorite = items.some((item) => item.id === showId);
    const action = isFavorite ? 'remove' : 'add';
    let result: FavoriteUpdateResult | 'skipped';

    try {
        result = await (isFavorite ? removeFavorite(showId, token) : addFavorite(showId, token));
    } catch (error) {
        if (!isCurrentSession(token)) {
            return [null, 'skipped'];
        }

        track({name: 'favorite_update_failed', properties: {showId, action}});

        return [error instanceof Error ? error : new Error(`Could not ${action} favorite.`, {cause: error}), null];
    }

    if (result !== 'skipped') {
        track({name: 'favorite_updated', properties: {showId, action}});
    }

    return [null, result];
}

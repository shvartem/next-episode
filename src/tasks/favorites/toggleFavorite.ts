import {track} from '~/lib/analytics';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {addFavorite} from './addFavorite';
import {removeFavorite} from './removeFavorite';
import type {FavoriteTaskResult} from './types';

export async function toggleFavorite(showId: number): Promise<FavoriteTaskResult> {
    const {items} = useFavoritesStore.getState();
    const isFavorite = items?.some((item) => item.id === showId);

    const result = await (isFavorite ? removeFavorite(showId) : addFavorite(showId));
    const action = isFavorite ? 'remove' : 'add';

    if (result[0] !== null) {
        track({name: 'favorite_update_failed', properties: {showId, action}});
    } else if (result[1] !== 'skipped') {
        track({name: 'favorite_updated', properties: {showId, action}});
    }

    return result;
}

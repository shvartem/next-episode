import {favoritesRepository} from '~/lib/backend';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';
import type {FavoriteTaskResult} from './types';

export async function removeFavorite(showId: number): Promise<FavoriteTaskResult> {
    const token = useSessionStore.getState().session?.token;

    if (!token || useFavoritesStore.getState().items === null) {
        return [null, 'skipped'];
    }

    try {
        await favoritesRepository.removeFavorite(showId, token);

        if (useSessionStore.getState().session?.token !== token) {
            return [null, 'skipped'];
        }

        useFavoritesStore.setState((state) => ({
            items: (state.items ?? []).filter((item) => item.id !== showId),
        }));

        return [null, 'removed'];
    } catch (error) {
        if (useSessionStore.getState().session?.token !== token) {
            return [null, 'skipped'];
        }

        return [error instanceof Error ? error : new Error('Could not remove favorite.', {cause: error}), null];
    }
}

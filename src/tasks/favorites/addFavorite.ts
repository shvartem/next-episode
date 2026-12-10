import {favoritesRepository} from '~/lib/backend';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';
import type {FavoriteTaskResult} from './types';

export async function addFavorite(showId: number): Promise<FavoriteTaskResult> {
    const token = useSessionStore.getState().session?.token;

    if (!token || useFavoritesStore.getState().items === null) {
        return [null, 'skipped'];
    }

    try {
        const {item} = await favoritesRepository.addFavorite(showId, token);

        if (useSessionStore.getState().session?.token !== token) {
            return [null, 'skipped'];
        }

        useFavoritesStore.setState((state) => {
            const remaining = (state.items ?? []).filter((favorite) => favorite.id !== showId);

            return {items: [...remaining, item].sort((a, b) => a.id - b.id)};
        });

        return [null, 'added'];
    } catch (error) {
        if (useSessionStore.getState().session?.token !== token) {
            return [null, 'skipped'];
        }

        return [error instanceof Error ? error : new Error('Could not add favorite.', {cause: error}), null];
    }
}

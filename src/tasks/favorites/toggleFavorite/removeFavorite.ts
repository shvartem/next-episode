import {favoritesRepository} from '~/lib/backend';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {isCurrentSession} from './isCurrentSession';

export async function removeFavorite(showId: number, token: string): Promise<'removed' | 'skipped'> {
    await favoritesRepository.removeFavorite(showId, token);

    if (!isCurrentSession(token)) {
        return 'skipped';
    }

    useFavoritesStore.setState((state) => ({
        items: (state.items ?? []).filter((item) => item.id !== showId),
    }));

    return 'removed';
}

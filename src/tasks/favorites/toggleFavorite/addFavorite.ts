import {favoritesRepository} from '~/lib/backend';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {isCurrentSession} from './isCurrentSession';

export async function addFavorite(showId: number, token: string): Promise<'added' | 'skipped'> {
    const {item} = await favoritesRepository.addFavorite(showId, token);

    if (!isCurrentSession(token)) {
        return 'skipped';
    }

    useFavoritesStore.setState((state) => {
        const remaining = (state.items ?? []).filter((favorite) => favorite.id !== showId);

        return {items: [...remaining, item].sort((a, b) => a.id - b.id)};
    });

    return 'added';
}

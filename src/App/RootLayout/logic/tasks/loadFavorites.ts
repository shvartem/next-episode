import {favoritesRepository} from '~/lib/backend';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export async function loadFavorites(token: string, signal: AbortSignal) {
    const isCurrentSession = () => !signal.aborted && useSessionStore.getState().session?.token === token;

    try {
        const {items} = await favoritesRepository.getFavorites(token, signal);

        if (isCurrentSession()) {
            useFavoritesStore.setState({items, loadFailed: false});
        }
    } catch {
        if (isCurrentSession()) {
            useFavoritesStore.setState({loadFailed: true});
        }
    }
}

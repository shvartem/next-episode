import {sessionRepository} from '~/lib/backend';
import {sessionTokenStorage} from '~/lib/sessionStorage';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export async function login(email: string) {
    const session = await sessionRepository.login(email);
    sessionTokenStorage.set(session.token);
    useFavoritesStore.setState(useFavoritesStore.getInitialState());
    useSessionStore.setState({session});
}

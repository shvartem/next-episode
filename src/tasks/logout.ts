import {sessionRepository} from '~/api';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';
import {SESSION_TOKEN_KEY} from './login';

export async function logout() {
    const {session} = useSessionStore.getState();

    if (!session) {
        return;
    }

    await sessionRepository.logout(session.token);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    useFavoritesStore.setState(useFavoritesStore.getInitialState());
    useSessionStore.setState({session: null});
}

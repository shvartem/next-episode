import {sessionRepository} from '~/lib/backend';
import {sessionTokenStorage} from '~/lib/sessionStorage';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export async function logout() {
    const {session} = useSessionStore.getState();

    if (!session) {
        return;
    }

    await sessionRepository.logout(session.token);

    if (useSessionStore.getState().session?.token !== session.token) {
        return;
    }

    sessionTokenStorage.remove();
    useFavoritesStore.setState(useFavoritesStore.getInitialState());
    useSessionStore.setState({session: null});
}

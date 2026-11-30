import {sessionRepository} from '~/api';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export const SESSION_TOKEN_KEY = 'next-episode:session';

export async function login(email: string) {
    const session = await sessionRepository.login(email);
    sessionStorage.setItem(SESSION_TOKEN_KEY, session.token);
    useFavoritesStore.setState(useFavoritesStore.getInitialState());
    useSessionStore.setState({session});
}

import {sessionRepository} from '~/lib/backend';
import {sessionTokenStorage} from '~/lib/sessionStorage';
import {useSessionStore} from '~/stores/sessionStore';

export async function restoreSession() {
    const token = sessionTokenStorage.get();

    if (!token) {
        return;
    }

    try {
        const session = await sessionRepository.get(token);

        if (sessionTokenStorage.get() === token) {
            useSessionStore.setState({session});
        }
    } catch {
        // Keep the app available for browsing if the session cannot be restored.
    }
}

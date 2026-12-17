import {HttpError, sessionRepository} from '~/lib/backend';
import {sessionTokenStorage} from '~/lib/sessionStorage';
import {useSessionStore} from '~/stores/sessionStore';

export async function restoreSession() {
    try {
        const token = sessionTokenStorage.get();

        if (!token) {
            return;
        }

        const session = await sessionRepository.get(token).catch((error: unknown) => {
            if (error instanceof HttpError && error.status === 401 && sessionTokenStorage.get() === token) {
                sessionTokenStorage.remove();
            }

            return null;
        });

        if (session && sessionTokenStorage.get() === token) {
            useSessionStore.setState({session, isRestoringSession: false});
        }
    } finally {
        if (useSessionStore.getState().isRestoringSession) {
            useSessionStore.setState({isRestoringSession: false});
        }
    }
}

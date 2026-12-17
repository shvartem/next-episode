import {setFeatureFlag} from '~/lib/backend';
import {useSessionStore} from '~/stores/sessionStore';

export async function setNewCardDesign(enabled: boolean) {
    const {session} = useSessionStore.getState();

    if (!session) {
        throw new Error('Login required');
    }

    await setFeatureFlag('isNewCardDesign', enabled, session.token);
}

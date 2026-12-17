import {useSessionStore} from '~/stores/sessionStore';

export const isCurrentSession = (token: string) => useSessionStore.getState().session?.token === token;

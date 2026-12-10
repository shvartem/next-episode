import type {Session} from '../../../../shared/auth';
import {api} from './api';

export const sessionRepository = {
    login: (email: string) => api.createRequest<Session>({
        endpoint: '/session',
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email}),
    }),
    get: (token: string) => api.createRequest<Session>({
        endpoint: '/session',
        headers: {Authorization: `Bearer ${token}`},
    }),
    logout: (token: string) => api.createRequest<null>({
        endpoint: '/session',
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
    }),
};

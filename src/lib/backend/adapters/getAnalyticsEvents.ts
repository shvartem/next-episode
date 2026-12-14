import type {StoredAnalyticsEvent} from '../../../../shared/analytics';
import {api} from './api';

export function getAnalyticsEvents(token: string, signal: AbortSignal) {
    return api.createRequest<StoredAnalyticsEvent[]>({
        endpoint: '/analytics',
        headers: {Authorization: `Bearer ${token}`},
        signal,
    });
}

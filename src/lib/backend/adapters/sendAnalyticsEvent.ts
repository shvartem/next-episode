import type {AnalyticsEvent} from '../../../../shared/analytics';
import {getVisitorId, sessionTokenStorage} from '~/lib/sessionStorage';
import {api} from './api';

export async function sendAnalyticsEvent(event: AnalyticsEvent) {
    const token = sessionTokenStorage.get();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Visitor-Id': getVisitorId(),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return api.createEmptyRequest({
        endpoint: '/analytics',
        method: 'POST',
        referrerPolicy: 'no-referrer',
        headers,
        body: JSON.stringify(event),
    });
}

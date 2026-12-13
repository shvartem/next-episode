import type {StoredAnalyticsEvent} from '../../../../shared/analytics';
import {api} from './api';

export function getAnalyticsEvents(signal: AbortSignal) {
    return api.createRequest<StoredAnalyticsEvent[]>({endpoint: '/analytics', signal});
}

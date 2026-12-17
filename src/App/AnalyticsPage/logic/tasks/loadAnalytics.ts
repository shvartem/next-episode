import {getAnalyticsEvents} from '~/lib/backend';

export function loadAnalytics(token: string, signal: AbortSignal) {
    return getAnalyticsEvents(token, signal);
}

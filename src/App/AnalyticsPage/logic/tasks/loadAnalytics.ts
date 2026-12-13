import {getAnalyticsEvents} from '~/lib/backend';

export function loadAnalytics(signal: AbortSignal) {
    return getAnalyticsEvents(signal);
}

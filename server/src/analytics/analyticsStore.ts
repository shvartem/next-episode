import type {AnalyticsEvent} from '../../../shared/analytics.ts';

interface Identity {
    visitorId: string | null;
    userId: string | null;
}

const LIMIT = 10_000;
const events: (AnalyticsEvent & Identity & {timestamp: string})[] = [];

export const analyticsStore = {
    add(event: AnalyticsEvent, identity: Identity) {
        events.push({...event, ...identity, timestamp: new Date().toISOString()});

        if (events.length > LIMIT) {
            events.shift();
        }
    },

    getAll() {
        return events.slice();
    },
};

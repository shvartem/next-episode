import type {AnalyticsEvent, StoredAnalyticsEvent} from '../../../shared/analytics.ts';

type Identity = Pick<StoredAnalyticsEvent, 'visitorId' | 'userId'>;

const LIMIT = 10_000;
const events: StoredAnalyticsEvent[] = [];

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

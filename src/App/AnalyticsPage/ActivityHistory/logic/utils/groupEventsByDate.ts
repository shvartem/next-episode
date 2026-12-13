import type {StoredAnalyticsEvent} from '../../../../../../shared/analytics';
import type {HistoryEvent} from '../../types';
import {formatEvent} from './formatEvent';
import {formatTimestamp} from './formatTimestamp';

export function groupEventsByDate(events: StoredAnalyticsEvent[]) {
    const days = new Map<string, HistoryEvent[]>();

    for (const [id, event] of events.entries()) {
        const {day, time} = formatTimestamp(event.timestamp);
        let items = days.get(day);

        if (!items) {
            items = [];
            days.set(day, items);
        }

        items.push({
            ...formatEvent(event),
            id,
            timestamp: event.timestamp,
            time,
            isError: event.name.endsWith('_failed'),
        });
    }

    return Array.from(days, ([day, items]) => ({day, items}));
}

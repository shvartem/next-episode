import type {StoredAnalyticsEvent} from '../../../../../shared/analytics';
import type {UserGroup} from '../../types';

export function groupEventsByUser(events: StoredAnalyticsEvent[]) {
    const groups = new Map<string, UserGroup>();

    // The API returns events in insertion order, including ties within one millisecond.
    for (const event of events.toReversed()) {
        const id = event.userId ?? 'anonymous';
        let group = groups.get(id);

        if (!group) {
            const label = event.userId ? `Пользователь ${id.slice(0, 8)}` : 'Анонимные посетители';
            group = {id, label, events: []};
            groups.set(id, group);
        }

        group.events.push(event);
    }

    const anonymous = groups.get('anonymous');
    groups.delete('anonymous');

    return anonymous ? [anonymous, ...groups.values()] : [...groups.values()];
}

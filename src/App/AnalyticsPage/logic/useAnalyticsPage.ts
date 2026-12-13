import {useEffect, useMemo, useState} from 'react';
import type {StoredAnalyticsEvent} from '../../../../shared/analytics';
import {loadAnalytics} from './tasks/loadAnalytics';
import {groupEventsByUser} from './utils/groupEventsByUser';

export function useAnalyticsPage() {
    const [events, setEvents] = useState<StoredAnalyticsEvent[]>([]);
    const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
    const [selectedId, selectUser] = useState<string>();

    useEffect(() => {
        if (status !== 'loading') {
            return;
        }

        const controller = new AbortController();
        const {signal} = controller;

        loadAnalytics(signal).then(result => {
            if (!signal.aborted) {
                setEvents(result);
                setStatus('ready');
            }
        }).catch(() => {
            if (!signal.aborted) {
                setStatus('error');
            }
        });

        return () => controller.abort();
    }, [status]);

    const groups = useMemo(() => groupEventsByUser(events), [events]);
    const selected = groups.find(group => group.id === selectedId) ?? groups[0];

    const users = groups.map(({id, label, events}) => ({
        id, label, count: events.length, isSelected: id === selected.id, onSelect: () => selectUser(id),
    }));

    return {status, users, selected, retry: () => setStatus('loading')};
}

import {useEffect, useMemo, useState} from 'react';
import type {StoredAnalyticsEvent} from '../../../../shared/analytics';
import {useSessionStore} from '~/stores/sessionStore';
import {loadAnalytics} from './tasks/loadAnalytics';
import {groupEventsByUser} from './utils/groupEventsByUser';

export function useAnalyticsPage() {
    const session = useSessionStore(state => state.session);
    const token = session?.canReadAnalytics ? session.token : null;
    const [previousToken, setPreviousToken] = useState(token);
    const [events, setEvents] = useState<StoredAnalyticsEvent[]>([]);
    const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
    const [selectedId, selectUser] = useState<string>();

    if (previousToken !== token) {
        setPreviousToken(token);
        setEvents([]);
        setStatus('loading');
        selectUser(undefined);
    }

    useEffect(() => {
        if (!token || status !== 'loading') {
            return;
        }

        const controller = new AbortController();
        const {signal} = controller;

        loadAnalytics(token, signal).then(result => {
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
    }, [status, token]);

    const groups = useMemo(() => groupEventsByUser(events), [events]);
    const selected = groups.find(group => group.id === selectedId) ?? groups[0];

    const users = groups.map(({id, label, events}) => ({
        id, label, count: events.length, isSelected: id === selected.id, onSelect: () => selectUser(id),
    }));

    return {
        isLoggedIn: session !== null,
        canReadAnalytics: session?.canReadAnalytics === true,
        status,
        users,
        selected,
        retry: () => setStatus('loading'),
    };
}

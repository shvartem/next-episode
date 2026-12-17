import {useEffect, useMemo, useState} from 'react';
import type {StoredAnalyticsEvent} from '#/shared/analytics';
import {useSessionStore} from '~/stores/sessionStore';
import {loadAnalytics} from './tasks/loadAnalytics';
import {buildUserList} from './utils/buildUserList';
import {groupEventsByUser} from './utils/groupEventsByUser';

export function useAnalyticsPage() {
    const sessionToken = useSessionStore(state => state.session?.token);
    const canReadAnalytics = useSessionStore(state => state.session?.canReadAnalytics === true);
    const isRestoringSession = useSessionStore(state => state.isRestoringSession);
    const token = canReadAnalytics ? sessionToken : undefined;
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

    const users = buildUserList(groups, selected?.id, selectUser);

    return {
        isRestoringSession,
        isLoggedIn: sessionToken !== undefined,
        canReadAnalytics,
        status,
        users,
        selected,
        retry: () => setStatus('loading'),
    };
}

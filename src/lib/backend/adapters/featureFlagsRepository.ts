import {createSSE, useSSE} from '~/lib/events';
import {api, apiBaseUrl} from './api';

export const setFeatureFlag = (name: string, enabled: boolean) =>
    api.createEmptyRequest({
        endpoint: `/feature-flags/set/${encodeURIComponent(name)}`,
        method: 'GET',
        queryParams: {enabled: String(enabled)},
    });

type FeatureFlags = ReadonlyMap<string, boolean>;

const featureFlags = createSSE<FeatureFlags>({
    url: `${apiBaseUrl}/feature-flags/events`,
    initialSnapshot: new Map(),
    parseSnapshot(flags) {
        if (!flags || typeof flags !== 'object' || Array.isArray(flags)) {
            return undefined;
        }

        const snapshot = new Map<string, boolean>();

        for (const [name, value] of Object.entries(flags)) {
            if (typeof value !== 'boolean') {
                return undefined;
            }

            snapshot.set(name, value);
        }

        return snapshot;
    },
});

export const useFeatureFlag = (name: string, fallback = false) =>
    useSSE({
        subscribe: featureFlags.subscribe,
        getSnapshot: () => featureFlags.getSnapshot().get(name) ?? fallback,
    });

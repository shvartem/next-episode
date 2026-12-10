import {featureFlagsSnapshotType} from '../../../../shared/sseMessages';
import type {SSEMessage} from '../../../../shared/sseMessages';
import {createSSE} from '~/lib/events';
import {apiBaseUrl} from './api';

const eventStream = createSSE(`${apiBaseUrl}/events`);

const supportedEventTypes = {
    [featureFlagsSnapshotType]: true,
} satisfies Record<SSEMessage['type'], true>;

const isSupportedEventType = (type: unknown): type is SSEMessage['type'] =>
    typeof type === 'string' && Object.hasOwn(supportedEventTypes, type);

const isFeatureFlags = (payload: unknown): payload is Record<string, boolean> =>
    payload !== null &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    Object.values(payload).every((value) => typeof value === 'boolean');

const parseMessage = (data: unknown): SSEMessage | undefined => {
    if (!data || typeof data !== 'object' || !('type' in data) || !('payload' in data)) {
        return undefined;
    }

    const {type, payload} = data;

    if (!isSupportedEventType(type)) {
        return undefined;
    }

    switch (type) {
        case featureFlagsSnapshotType:
            return isFeatureFlags(payload) ? {type, payload} : undefined;
        default:
            return type satisfies never;
    }
};

export const subscribeToEvents = (listener: (message: SSEMessage) => void) => {
    const unsubscribe = eventStream.subscribe((data) => {
        const message = parseMessage(data);

        if (message) {
            listener(message);
        }
    });

    return unsubscribe;
};

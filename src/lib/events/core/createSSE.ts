import {safeParseJson} from './safeParseJson';

interface Options<T> {
    url: string;
    initialSnapshot: T;
    parseSnapshot: (data: unknown) => T | undefined;
}

export interface SSEStore<T> {
    subscribe: (listener: () => void) => () => void;
    getSnapshot: () => T;
}

export const createSSE = <T>({url, initialSnapshot, parseSnapshot}: Options<T>): SSEStore<T> => {
    let snapshot = initialSnapshot;
    let source: EventSource | undefined;
    const listeners = new Set<() => void>();

    const subscribe = (listener: () => void) => {
        listeners.add(listener);

        if (!source) {
            const connection = new EventSource(url);
            source = connection;

            connection.onmessage = (event) => {
                if (source !== connection) {
                    return;
                }

                const result = safeParseJson(event.data);

                if (!result.success) {
                    console.error('Incorrect JSON');

                    return;
                }

                const nextSnapshot = parseSnapshot(result.data);

                if (nextSnapshot === undefined || Object.is(snapshot, nextSnapshot)) {
                    return;
                }

                snapshot = nextSnapshot;
                listeners.forEach((notify) => notify());
            };
        }

        return () => {
            listeners.delete(listener);

            if (listeners.size === 0) {
                source?.close();
                source = undefined;
            }
        };
    };

    return {subscribe, getSnapshot: () => snapshot};
};

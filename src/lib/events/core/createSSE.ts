import {safeParseJson} from './safeParseJson';

type MessageListener = (message: unknown) => void;

export const createSSE = (url: string) => {
    let source: EventSource | undefined;
    const listeners = new Set<MessageListener>();

    const subscribe = (listener: MessageListener) => {
        const notify: MessageListener = (message) => listener(message);
        listeners.add(notify);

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

                listeners.forEach((onMessage) => onMessage(result.data));
            };
        }

        return () => {
            listeners.delete(notify);

            if (listeners.size === 0) {
                source?.close();
                source = undefined;
            }
        };
    };

    return {subscribe};
};

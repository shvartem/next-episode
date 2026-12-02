import type {RequestHandler} from 'express';
import {featureFlagsStore} from './featureFlagsStore.ts';

const heartbeatIntervalMs = 15_000;

export const streamFeatureFlags: RequestHandler = (_req, res) => {
    res.type('text/event-stream').set('X-Accel-Buffering', 'no');

    const write = (frame: string) => {
        if (!res.destroyed && !res.write(frame)) {
            res.destroy();
        }
    };

    const sendSnapshot = (snapshot: Record<string, boolean>) => {
        write(`data: ${JSON.stringify(snapshot)}\n\n`);
    };

    const unsubscribe = featureFlagsStore.subscribe(sendSnapshot);
    const heartbeat = setInterval(() => write(': heartbeat\n\n'), heartbeatIntervalMs);

    res.once('close', () => {
        clearInterval(heartbeat);
        unsubscribe();
    });

    sendSnapshot(featureFlagsStore.readAll());
};

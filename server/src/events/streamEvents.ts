import type {RequestHandler} from 'express';
import {featureFlagsSnapshotType} from '../../../shared/sseMessages.ts';
import type {FeatureFlagsPayload, SSEMessage} from '../../../shared/sseMessages.ts';
import {featureFlagsStore} from '../featureFlags/featureFlagsStore.ts';

const heartbeatIntervalMs = 15_000;

export const streamEvents: RequestHandler = (_req, res) => {
    res.type('text/event-stream').set('X-Accel-Buffering', 'no');

    const write = (frame: string) => {
        if (!res.destroyed && !res.write(frame)) {
            res.destroy();
        }
    };

    const sendSnapshot = (snapshot: FeatureFlagsPayload) => {
        const message: SSEMessage = {type: featureFlagsSnapshotType, payload: snapshot};

        write(`data: ${JSON.stringify(message)}\n\n`);
    };

    const unsubscribe = featureFlagsStore.subscribe(sendSnapshot);
    const heartbeat = setInterval(() => write(': heartbeat\n\n'), heartbeatIntervalMs);

    res.once('close', () => {
        clearInterval(heartbeat);
        unsubscribe();
    });

    sendSnapshot(featureFlagsStore.readAll());
};

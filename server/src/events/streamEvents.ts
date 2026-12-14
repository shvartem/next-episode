import type {RequestHandler} from 'express';
import {featureFlagsSnapshotType} from '../../../shared/sseMessages.ts';
import type {FeatureFlagsPayload} from '../../../shared/sseMessages.ts';
import {featureFlagsStore} from '../featureFlags/featureFlagsStore.ts';
import {formatSSEMessage} from './utils/formatSSEMessage.ts';

const heartbeatIntervalMs = 15_000;

export const streamEvents: RequestHandler = (_req, res) => {
    res.type('text/event-stream').set('X-Accel-Buffering', 'no');

    const write = (frame: string) => {
        if (res.destroyed) {
            return;
        }

        const canContinue = res.write(frame);

        if (!canContinue) {
            res.destroy();
        }
    };

    const sendSnapshot = (snapshot: FeatureFlagsPayload) => {
        write(formatSSEMessage({type: featureFlagsSnapshotType, payload: snapshot}));
    };

    const unsubscribe = featureFlagsStore.subscribe(sendSnapshot);
    const heartbeat = setInterval(() => write(': heartbeat\n\n'), heartbeatIntervalMs);

    res.once('close', () => {
        clearInterval(heartbeat);
        unsubscribe();
    });

    sendSnapshot(featureFlagsStore.readAll());
};

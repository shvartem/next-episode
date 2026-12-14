import {createHmac, randomBytes} from 'node:crypto';
import type {AnalyticsEvent} from '../../../../shared/analytics.ts';
import {analyticsStore} from '../analyticsStore.ts';

interface Visitor {
    visitorId: string | null;
    email: string | null;
}

// Ключ живёт столько же, сколько события в памяти сервера.
const key = randomBytes(32);

function getUserId(email: string): string {
    return createHmac('sha256', key).update(email).digest('hex');
}

export function addAnalyticsEvent(event: AnalyticsEvent, {visitorId, email}: Visitor): void {
    const userId = email === null ? null : getUserId(email);
    analyticsStore.add(event, {visitorId, userId});
}

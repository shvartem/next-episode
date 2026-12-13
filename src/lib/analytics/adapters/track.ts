import type {AnalyticsEvent} from '../../../../shared/analytics';
import {sendAnalyticsEvent} from '~/lib/backend';

export function track(event: AnalyticsEvent): void {
    void sendAnalyticsEvent(event).catch(() => {
        // Сбой аналитики не должен прерывать действие пользователя.
    });
}

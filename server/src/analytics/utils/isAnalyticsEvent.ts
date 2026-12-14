import {eventProperties, type AnalyticsEvent} from '../../../../shared/analytics.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isAnalyticsEvent(value: unknown): value is AnalyticsEvent {
    if (!isRecord(value) || Object.keys(value).length !== 2) {
        return false;
    }

    const {name, properties} = value;

    if (typeof name !== 'string' || !Object.hasOwn(eventProperties, name) || !isRecord(properties)) {
        return false;
    }

    const checks = Object.entries(eventProperties[name as AnalyticsEvent['name']]);

    return checks.length === Object.keys(properties).length &&
        checks.every(([key, check]) => check(properties[key]));
}

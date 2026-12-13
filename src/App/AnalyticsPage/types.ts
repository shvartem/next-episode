import type {StoredAnalyticsEvent} from '../../../shared/analytics';

export interface UserGroup {
    id: string;
    label: string;
    events: StoredAnalyticsEvent[];
}

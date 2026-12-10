import {api} from './api';

export const setFeatureFlag = (name: string, enabled: boolean) =>
    api.createEmptyRequest({
        endpoint: `/feature-flags/set/${encodeURIComponent(name)}`,
        method: 'GET',
        queryParams: {enabled: String(enabled)},
    });

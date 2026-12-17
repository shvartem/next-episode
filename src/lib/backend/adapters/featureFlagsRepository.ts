import {api} from './api';

export const setFeatureFlag = (name: string, enabled: boolean, token: string) =>
    api.createEmptyRequest({
        endpoint: `/feature-flags/set/${encodeURIComponent(name)}`,
        method: 'GET',
        headers: {Authorization: `Bearer ${token}`},
        queryParams: {enabled: String(enabled)},
    });

import {createApi} from '../core/createApi';

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
export const api = createApi({baseUrl: apiBaseUrl});

import {createApi} from '../core/createApi';

export const api = createApi({baseUrl: import.meta.env.VITE_API_BASE_URL || '/api'});

import type {FavoriteResult, FavoritesResult} from '../../../../shared/favorites';
import {api} from './api';
import type {RequestOptions} from '../core/types';

async function requestFavorites<T>(endpoint: string, method: RequestOptions['method'], token: string, signal?: AbortSignal) {
    return api.createRequest<T>({
        endpoint,
        method,
        signal,
        headers: {Authorization: `Bearer ${token}`},
    });
}

export const favoritesRepository = {
    getFavorites: (token: string, signal?: AbortSignal) => requestFavorites<FavoritesResult>('/favorites', 'GET', token, signal),
    addFavorite: (showId: number, token: string) => requestFavorites<FavoriteResult>(`/favorites/${showId}`, 'PUT', token),
    removeFavorite: (showId: number, token: string) => api.createEmptyRequest({
        endpoint: `/favorites/${showId}`,
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
    }),
};

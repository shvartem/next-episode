import {create} from 'zustand';
import type {Show} from '#/shared/shows';

export interface FavoritesState {
    items: Show[] | null;
    loadFailed: boolean;
}

export const useFavoritesStore = create<FavoritesState>(() => ({
    items: null,
    loadFailed: false,
}));

export const useIsFavorite = (showId: number) =>
    useFavoritesStore((state) => state.items?.some((item) => item.id === showId) ?? false);

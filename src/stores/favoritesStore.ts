import {create} from 'zustand';
import type {Show} from '~/api';

export interface FavoritesState {
    items: Show[] | null;
    loadFailed: boolean;
}

export const useFavoritesStore = create<FavoritesState>(() => ({
    items: null,
    loadFailed: false,
}));

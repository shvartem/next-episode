import {create} from 'zustand';
import type {Show} from '../../shared/shows';

export interface FavoritesState {
    items: Show[] | null;
    loadFailed: boolean;
}

export const useFavoritesStore = create<FavoritesState>(() => ({
    items: null,
    loadFailed: false,
}));

import {create} from 'zustand';

interface SettingsState {
    isNewCardDesign: boolean;
}

export const useSettingsStore = create<SettingsState>(() => ({
    isNewCardDesign: false,
}));

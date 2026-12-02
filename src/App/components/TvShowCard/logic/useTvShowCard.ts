import {useSettingsStore} from '~/stores/settingsStore';

export const useTvShowCard = () => useSettingsStore((state) => state.isNewCardDesign);

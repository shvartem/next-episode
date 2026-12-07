import {useFeatureFlag} from '~/lib/backend';

export const useTvShowCard = () => useFeatureFlag('isNewCardDesign');

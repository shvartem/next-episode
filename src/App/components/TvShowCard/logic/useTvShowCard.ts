import {useFeatureFlag} from '~/stores/featureFlagsStore';

export const useTvShowCard = () => useFeatureFlag('isNewCardDesign');

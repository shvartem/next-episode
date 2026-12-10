import {setFeatureFlag} from '~/lib/backend';

export const setNewCardDesign = (enabled: boolean) => setFeatureFlag('isNewCardDesign', enabled);

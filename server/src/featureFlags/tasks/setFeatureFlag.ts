import {featureFlagsStore} from '../featureFlagsStore.ts';

export function setFeatureFlag(name: string, enabled: boolean): boolean {
    return featureFlagsStore.set(name, enabled);
}

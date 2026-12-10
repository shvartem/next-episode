import {create} from 'zustand';

interface FeatureFlagsState {
    flags: ReadonlyMap<string, boolean>;
}

export const useFeatureFlagsStore = create<FeatureFlagsState>(() => ({
    flags: new Map(),
}));

export const useFeatureFlag = (name: string, fallback = false) =>
    useFeatureFlagsStore((state) => state.flags.get(name) ?? fallback);

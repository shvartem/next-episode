export const featureFlagsSnapshotType = 'featureFlags.snapshot';

export type FeatureFlagsPayload = Record<string, boolean>;

type SSEEvents = {
    [featureFlagsSnapshotType]: FeatureFlagsPayload;
};

export type SSEMessage = {
    [Key in keyof SSEEvents]: {type: Key; payload: SSEEvents[Key]};
}[keyof SSEEvents];

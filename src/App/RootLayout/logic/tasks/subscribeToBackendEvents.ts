import {featureFlagsSnapshotType} from '../../../../../shared/sseMessages';
import {subscribeToEvents} from '~/lib/backend';
import {useFeatureFlagsStore} from '~/stores/featureFlagsStore';

export const subscribeToBackendEvents = () => {
    const unsubscribe = subscribeToEvents((message) => {
        const {type, payload} = message;

        switch (type) {
            case featureFlagsSnapshotType:
                useFeatureFlagsStore.setState({flags: new Map(Object.entries(payload))});
                break;
            default:
                return type satisfies never;
        }
    });

    return unsubscribe;
};

type Snapshot = Record<string, boolean>;
type Listener = (snapshot: Snapshot) => void;

export function createFeatureFlagsStore(defaults: Readonly<Snapshot>) {
    const flags = new Map(Object.entries(defaults));
    const listeners = new Set<Listener>();
    const readAll = () => Object.fromEntries(flags);

    return {
        readAll,
        subscribe(listener: Listener) {
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
            };
        },
        set(name: string, enabled: boolean) {
            if (!flags.has(name)) {
                return false;
            }

            if (flags.get(name) !== enabled) {
                flags.set(name, enabled);
                const snapshot = readAll();

                for (const listener of listeners) {
                    listener(snapshot);
                }
            }

            return true;
        },
    };
}

export const featureFlagsStore = createFeatureFlagsStore({isNewCardDesign: false});

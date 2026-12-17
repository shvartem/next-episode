import {storage} from '../core/storage';

const KEY = 'next-episode:visitor';

export function getVisitorId(): string {
    const existing = storage.get(KEY);

    if (existing) {
        return existing;
    }

    const id = crypto.randomUUID();
    storage.set(KEY, id);

    return id;
}

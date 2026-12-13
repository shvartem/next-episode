import type {Show} from '../../../../../shared/shows';

export const mergeFavoriteItems = (initialItems: Show[] | null, items: Show[] | null) => {
    const visibleItems = new Map((initialItems ?? []).map((item) => [item.id, item]));

    for (const item of items ?? []) {
        visibleItems.set(item.id, item);
    }

    return Array.from(visibleItems.values());
};

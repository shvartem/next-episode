import {useState} from 'react';
import {createPath, useLocation} from 'react-router';

import {toggleFavoriteWithToast} from '../../handlers/updateFavoriteWithToast';
import {useSessionStore} from '~/stores/sessionStore';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {mergeFavoriteItems} from './utils/mergeFavoriteItems';

export const useFavoritesPage = () => {
    const loginState = {returnTo: createPath(useLocation())};
    const session = useSessionStore((state) => state.session);

    const items = useFavoritesStore((state) => state.items);

    const loadFailed = useFavoritesStore((state) => state.loadFailed);

    const loadError = loadFailed ? 'Could not load favorites. Refresh the page to try again.' : null;

    const [snapshot, setSnapshot] = useState(() => ({session, items}));

    if (snapshot.session !== session || (snapshot.items === null && items !== null)) {
        setSnapshot({session, items});
    }

    const initialItems = snapshot.session === session ? snapshot.items : items;

    return {
        onFavoriteClick: toggleFavoriteWithToast,
        isLoggedIn: session !== null,
        loginState,
        items: mergeFavoriteItems(initialItems, items),
        isLoading: items === null && !loadFailed,
        loadError,
    };
};

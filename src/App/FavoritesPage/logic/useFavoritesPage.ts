import {useState} from 'react';
import {createPath, useLocation} from 'react-router';

import {toggleFavoriteWithToast} from '../../handlers/updateFavoriteWithToast';
import {useSessionStore} from '~/stores/sessionStore';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {mergeFavoriteItems} from './utils/mergeFavoriteItems';

export const useFavoritesPage = () => {
    const loginState = {returnTo: createPath(useLocation())};
    const token = useSessionStore((state) => state.session?.token);
    const isRestoringSession = useSessionStore((state) => state.isRestoringSession);

    const items = useFavoritesStore((state) => state.items);

    const loadFailed = useFavoritesStore((state) => state.loadFailed);

    const loadError = loadFailed ? 'Could not load favorites. Refresh the page to try again.' : null;

    const [snapshot, setSnapshot] = useState(() => ({token, items}));

    if (snapshot.token !== token || (snapshot.items === null && items !== null)) {
        setSnapshot({token, items});
    }

    const initialItems = snapshot.token === token ? snapshot.items : items;

    return {
        onFavoriteClick: toggleFavoriteWithToast,
        isRestoringSession,
        isLoggedIn: token !== undefined,
        loginState,
        items: mergeFavoriteItems(initialItems, items),
        isLoading: items === null && !loadFailed,
        loadError,
    };
};

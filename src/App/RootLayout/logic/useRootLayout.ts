import {track} from '~/lib/analytics';
import {useEffect, useRef, useState} from 'react';
import {createPath, matchPath, useLocation} from 'react-router';
import {getScreen} from './utils/getScreen';
import {logout} from '~/tasks/session/logout';
import {toastNotify} from '~/tasks/toastNotify';
import {loadFavorites} from './tasks/loadFavorites';
import {subscribeToBackendEvents} from './tasks/subscribeToBackendEvents';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export const useRootLayout = () => {
    const location = useLocation();
    const previousPath = useRef<string | null>(null);
    const {pathname} = location;

    useEffect(() => {
        if (previousPath.current === pathname) {
            return;
        }

        previousPath.current = pathname;

        if (import.meta.env.DEV && matchPath('/analytics', pathname)) {
            return;
        }

        const screen = getScreen(pathname);
        track({name: 'page_viewed', properties: {screen}});
    }, [pathname]);

    const loginState = matchPath('/login', location.pathname) ? location.state : {returnTo: createPath(location)};
    const count = useFavoritesStore((state) => state.items?.length);
    const token = useSessionStore((state) => state.session?.token);

    useEffect(() => {
        if (!token) {
            return;
        }

        const controller = new AbortController();

        loadFavorites(token, controller.signal);

        return () => {
            controller.abort();
        };
    }, [token]);

    useEffect(() => {
        const unsubscribe = subscribeToBackendEvents();

        return () => {
            unsubscribe();
        };
    }, []);

    const email = useSessionStore((state) => state.session?.email);

    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        track({name: 'logout_clicked', properties: {}});
        setIsLoggingOut(true);

        try {
            await logout();
            track({name: 'logout_succeeded', properties: {}});
        } catch {
            track({name: 'logout_failed', properties: {}});
            toastNotify('Could not log out. Try again.', 4_000);
        } finally {
            setIsLoggingOut(false);
        }
    };

    const favoritesLabel = count === undefined ? 'Favorites' : `Favorites (${count})`;

    return {favoritesLabel, loginState, email, isLoggingOut, handleLogout};
};

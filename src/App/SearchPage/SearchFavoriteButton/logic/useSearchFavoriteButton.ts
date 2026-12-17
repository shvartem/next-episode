import {track} from '~/lib/analytics';
import {useId, useOptimistic, useTransition} from 'react';
import {createPath, useLocation} from 'react-router';
import {toggleFavoriteWithToast} from '../../../handlers/updateFavoriteWithToast';
import type {Props} from '../types';
import {useFavoritesStore, useIsFavorite} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export const useSearchFavoriteButton = (props: Props) => {
    const {show} = props;

    const loginState = {returnTo: createPath(useLocation())};

    const loginPromptId = useId();

    const isRestoringSession = useSessionStore((state) => state.isRestoringSession);
    const isLoggedIn = useSessionStore((state) => state.session !== null);
    const isFavorite = useIsFavorite(show.id);

    const [isUpdating, startTransition] = useTransition();
    const [isOptimisticFavorite, setIsOptimisticFavorite] = useOptimistic(isFavorite);

    const isFavoritesLoaded = useFavoritesStore((state) => state.items !== null);

    const handleFavoriteClick = () => {
        track({
            name: 'favorite_clicked',
            properties: {
                showId: show.id,
                screen: 'search',
                action: isFavorite ? 'remove' : 'add',
                requiresLogin: !isLoggedIn,
            },
        });

        if (isUpdating || !isLoggedIn || !isFavoritesLoaded) {
            return;
        }

        startTransition(async () => {
            setIsOptimisticFavorite(!isFavorite);

            await toggleFavoriteWithToast(show);
        });
    };

    return {
        favoriteLabel: isLoggedIn || isRestoringSession ? `Favorite ${show.name}` : 'Log in to add favorites',
        favoriteLoginPromptId: isLoggedIn || isRestoringSession ? undefined : loginPromptId,
        favoritePressed: isLoggedIn ? isOptimisticFavorite : undefined,
        isFavorite: isOptimisticFavorite,
        isFavoriteDisabled: isRestoringSession || (isLoggedIn && (!isFavoritesLoaded || isUpdating)),
        loginState,
        handleFavoriteClick,
    };
};

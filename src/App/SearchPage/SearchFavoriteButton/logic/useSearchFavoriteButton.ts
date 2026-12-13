import {track} from '~/lib/analytics';
import {useId, useOptimistic, useTransition} from 'react';
import {createPath, useLocation} from 'react-router';
import {toggleFavoriteWithToast} from '../../../handlers/updateFavoriteWithToast';
import type {Props} from '../types';
import {useFavoritesStore} from '~/stores/favoritesStore';
import {useSessionStore} from '~/stores/sessionStore';

export const useSearchFavoriteButton = (props: Props) => {
    const {show} = props;

    const loginState = {returnTo: createPath(useLocation())};

    const loginPromptId = useId();

    const isLoggedIn = useSessionStore((state) => state.session !== null);
    const isFavorite = useFavoritesStore((state) => state.items?.some((item) => item.id === show.id) ?? false);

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
        favoriteLabel: isLoggedIn ? `Favorite ${show.name}` : 'Log in to add favorites',
        favoriteLoginPromptId: isLoggedIn ? undefined : loginPromptId,
        favoritePressed: isLoggedIn ? isOptimisticFavorite : undefined,
        isFavorite: isOptimisticFavorite,
        isFavoriteDisabled: isLoggedIn && (!isFavoritesLoaded || isUpdating),
        loginState,
        handleFavoriteClick,
    };
};

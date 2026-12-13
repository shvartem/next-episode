import {useShowLink} from '../../hooks/useShowLink';
import {formatTvShowCard} from '../../formatTvShowCard';
import type {Props} from '../types';

export const useNewTvShowCard = ({card}: Props) => {
    return {
        ...formatTvShowCard(card),
        handleShowClick: useShowLink(card.id, 'new'),
        premiereCountry: card.premiereCountry,
    };
};

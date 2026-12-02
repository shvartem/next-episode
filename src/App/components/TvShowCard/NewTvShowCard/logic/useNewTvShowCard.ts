import {formatTvShowCard} from '../../formatTvShowCard';
import type {Props} from '../types';

export const useNewTvShowCard = ({card}: Props) => {
    return {
        ...formatTvShowCard(card),
        premiereCountry: card.premiereCountry,
    };
};

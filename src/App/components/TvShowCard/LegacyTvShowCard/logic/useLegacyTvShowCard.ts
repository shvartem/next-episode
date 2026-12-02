import {formatTvShowCard} from '../../formatTvShowCard';
import type {Props} from '../types';

export const useLegacyTvShowCard = ({card}: Props) => {
    return formatTvShowCard(card);
};

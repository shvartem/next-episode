import {LegacyTvShowCard} from './LegacyTvShowCard/LegacyTvShowCard';
import {NewTvShowCard} from './NewTvShowCard/NewTvShowCard';
import {useTvShowCard} from './logic/useTvShowCard';
import type {Props} from './types';

export const TvShowCard = (props: Props) => {
    const isNewCardDesign = useTvShowCard();

    return isNewCardDesign ? <NewTvShowCard {...props} /> : <LegacyTvShowCard {...props} />;
};

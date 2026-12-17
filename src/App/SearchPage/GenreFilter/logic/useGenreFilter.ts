import {track} from '~/lib/analytics';
import type {Props} from '../types';

export const useGenreFilter = (props: Props) => {
    const {genres, totalCount, selectedGenre, onChange} = props;

    const changeGenre = (to: string | null) => {
        if (selectedGenre !== to) {
            track({name: 'genre_changed', properties: {from: selectedGenre, to}});
        }

        onChange(to);
    };

    const chips = genres.map((genre) => {
        const isSelected = genre.name === selectedGenre;

        return {
            name: genre.name,
            count: genre.count,
            isSelected,
            handleClick: () => changeGenre(isSelected ? null : genre.name),
        };
    });

    return {
        isVisible: genres.length > 0,
        totalCount,
        isAllSelected: selectedGenre === null,
        handleReset: () => changeGenre(null),
        chips,
    };
};

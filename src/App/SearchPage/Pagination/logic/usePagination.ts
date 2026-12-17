import {track} from '~/lib/analytics';
import type {Props} from '../types';

export const usePagination = (props: Props) => {
    const {page, pagesCount, onChange} = props;

    const changePage = (to: number, via: 'previous' | 'next' | 'number') => {
        if (page !== to) {
            track({name: 'pagination_changed', properties: {from: page, to, via}});
        }

        onChange(to);
    };

    const pages = Array.from({length: pagesCount}, (_, index) => {
        const value = index + 1;

        return {
            value,
            label: `Page ${value}`,
            isCurrent: value === page,
            handleClick: () => changePage(value, 'number'),
        };
    });

    return {
        isVisible: pagesCount > 1,
        pages,
        isFirst: page === 1,
        isLast: page === pagesCount,
        handlePrevious: () => changePage(page - 1, 'previous'),
        handleNext: () => changePage(page + 1, 'next'),
    };
};

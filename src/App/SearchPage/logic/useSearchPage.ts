import {useLayoutEffect, useMemo} from 'react';

import debounce from 'debounce';

import type {SearchQuery} from '~/api';
import {toggleFavoriteWithToast} from '../../handlers/updateFavoriteWithToast';
import {useSearchPageParams} from './useSearchPageParams';
import {useSearchLocation} from './useSearchLocation';
import {useShowSearch} from './useShowSearch';

const SEARCH_DELAY_MS = 300;

export const useSearchPage = () => {
    const {search, genre, page, updateParams} = useSearchPageParams();
    const {locationKey, isHistoryNavigation, shouldLoadByLocation} = useSearchLocation();
    const q = search.trim();
    const {runSearch, clearSearch, error, isLoading, result} = useShowSearch({q, genre, page});
    const debouncedRunSearch = useMemo(() => debounce(runSearch, SEARCH_DELAY_MS), [runSearch]);

    // Отложенный поиск может отменить запрос для URL, восстановленного из истории.
    useLayoutEffect(() => {
        if (isHistoryNavigation) {
            debouncedRunSearch.clear();
        }
    }, [debouncedRunSearch, isHistoryNavigation, locationKey]);

    // При открытии страницы и переходах по истории запрос меняется без ввода в поле.
    useLayoutEffect(() => {
        if (shouldLoadByLocation) {
            if (q) {
                void runSearch({q, genre, page});
            } else {
                clearSearch();
            }
        }
    }, [clearSearch, genre, locationKey, page, q, runSearch, shouldLoadByLocation]);

    // После размонтирования страницы таймер мог бы запустить запрос.
    useLayoutEffect(() => {
        return () => debouncedRunSearch.clear();
    }, [debouncedRunSearch]);

    const updateSearch = (params: SearchQuery, replace = false) => {
        updateParams(params, replace);

        return runSearch({...params, q: params.q.trim()});
    };

    const handleSearch = (value: string) => {
        debouncedRunSearch.clear();

        updateParams({q: value, genre: null, page: 1}, true);

        const q = value.trim();

        if (q) {
            debouncedRunSearch({q, genre: null, page: 1});
        } else {
            clearSearch();
        }
    };

    const handleGenreChange = (value: string | null) => {
        debouncedRunSearch.clear();

        updateSearch({q: search, genre: value, page: 1});
    };

    const handlePageChange = (value: number) => {
        debouncedRunSearch.clear();

        updateSearch({q: search, genre, page: value});
    };

    return {
        search,
        error,
        isLoading: isLoading ?? (shouldLoadByLocation && Boolean(q)),
        result,
        hasMatches: (result?.totalCount ?? 0) > 0,
        onFavoriteClick: toggleFavoriteWithToast,
        selectedGenre: genre,
        searchHint: 'Results update automatically.',
        handleSearch,
        handleGenreChange,
        handlePageChange,
    };
};

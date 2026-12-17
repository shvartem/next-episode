import {useCallback, useEffect, useRef, useState} from 'react';
import type {SearchQuery} from '#/shared/shows';
import type {SearchResponse} from '../types';
import {searchShows} from './tasks/searchShows';
import {getSearchErrorMessage} from './utils/getSearchErrorMessage';
import {isSameSearchQuery} from './utils/isSameSearchQuery';

export const useShowSearch = (query: SearchQuery) => {
    const [response, setResponse] = useState<SearchResponse | null>(null);
    const request = useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            request.current?.abort();
        };
    }, []);

    const clearSearch = useCallback(() => {
        request.current?.abort();
        request.current = null;
        setResponse(null);
    }, []);

    const runSearch = useCallback(
        async (nextQuery: SearchQuery) => {
            if (!nextQuery.q) {
                clearSearch();

                return;
            }

            request.current?.abort();

            const controller = new AbortController();
            request.current = controller;
            setResponse({query: nextQuery, isLoading: true});

            const [error, result] = await searchShows(nextQuery, controller.signal);

            if (controller.signal.aborted) {
                return;
            }

            setResponse(error === null
                ? {query: nextQuery, result, isLoading: false}
                : {query: nextQuery, error: getSearchErrorMessage(error), isLoading: false});
        },
        [clearSearch],
    );

    const currentResponse =
        response && isSameSearchQuery(response.query, query) ? response : null;

    return {
        runSearch,
        clearSearch,
        error: currentResponse?.error,
        isLoading: currentResponse?.isLoading,
        result: currentResponse?.result,
    };
};

import {useCallback, useEffect, useRef, useState} from 'react';
import type {SearchQuery} from '../../../../shared/shows';
import type {SearchResponse} from '../types';
import {searchShows} from './tasks/searchShows';

export const useShowSearch = ({q, genre, page}: SearchQuery) => {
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
                : {query: nextQuery, error: error.message, isLoading: false});
        },
        [clearSearch],
    );

    const currentResponse =
        response?.query.q === q && response.query.genre === genre && response.query.page === page ? response : null;

    return {
        runSearch,
        clearSearch,
        error: currentResponse?.error,
        isLoading: currentResponse?.isLoading,
        result: currentResponse?.result,
    };
};

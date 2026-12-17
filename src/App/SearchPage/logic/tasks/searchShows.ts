import {track} from '~/lib/analytics';
import type {SearchQuery, SearchResult} from '#/shared/shows';
import {NetworkError, showsRepository} from '~/lib/backend';

type SearchTaskResult =
    | [error: null, result: SearchResult]
    | [error: Error, result: null];

export const searchShows = async (query: SearchQuery, signal: AbortSignal): Promise<SearchTaskResult> => {
    const {page} = query;

    try {
        const request = showsRepository.getShowsList(query, signal);

        // При повторном монтировании в StrictMode первый запрос сразу отменяется.
        queueMicrotask(() => {
            if (!signal.aborted) {
                track({name: 'search_started', properties: {page}});
            }
        });

        const result = await request;

        if (!signal.aborted) {
            track({name: 'search_completed', properties: {page: result.page, totalCount: result.totalCount}});
        }

        return [null, result];
    } catch (error) {
        if (!signal.aborted) {
            const reason = error instanceof NetworkError ? 'network' : 'request';
            track({name: 'search_failed', properties: {page, reason}});
        }

        return [error instanceof Error ? error : new Error('Could not load shows.', {cause: error}), null];
    }
};

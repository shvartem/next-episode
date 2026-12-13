import type {SearchQuery, SearchResult} from '../../../../../shared/shows';
import {showsRepository} from '~/lib/backend';

type SearchTaskResult =
    | [error: null, result: SearchResult]
    | [error: Error, result: null];

export const searchShows = async (query: SearchQuery, signal: AbortSignal): Promise<SearchTaskResult> => {
    try {
        return [null, await showsRepository.getShowsList(query, signal)];
    } catch (error) {
        return [error instanceof Error ? error : new Error('Could not load shows.', {cause: error}), null];
    }
};

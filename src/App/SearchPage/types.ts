import type {SearchQuery, SearchResult} from '../../../shared/shows';

export interface SearchResponse {
    query: SearchQuery;
    isLoading: boolean;
    result?: SearchResult;
    error?: string;
}

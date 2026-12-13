import {useSearchParams} from 'react-router';
import type {SearchQuery} from '../../../../shared/shows';
import {buildSearchParams} from './utils/buildSearchParams';
import {readPage} from './utils/readPage';

export const useSearchPageParams = () => {
    const [params, setParams] = useSearchParams();
    const search = params.get('q') ?? '';
    const genre = params.get('genre') || null;
    const page = readPage(params.get('page'));

    const updateParams = (next: SearchQuery, replace = false) => {
        const nextParams = buildSearchParams(params, next);

        if (nextParams.toString() !== params.toString()) {
            setParams(nextParams, {replace, flushSync: replace});
        }
    };

    return {search, genre, page, updateParams};
};

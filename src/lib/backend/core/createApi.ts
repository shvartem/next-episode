import {HttpError} from './HttpError';
import {NetworkError} from './NetworkError';
import {formatQueryParams} from './formatQueryParams';
import type {RequestOptions} from './types';

export const createApi = ({baseUrl}: {baseUrl: string}) => {
    const request = async ({endpoint, queryParams = {}, ...options}: RequestOptions) => {
        const url = `${baseUrl}${endpoint}${formatQueryParams(queryParams)}`;
        const response = await fetch(url, options).catch((error: unknown) => {
            if (options.signal?.aborted || !(error instanceof TypeError)) {
                throw error;
            }

            throw new NetworkError(error);
        });

        if (!response.ok) {
            throw new HttpError(response.status);
        }

        return response;
    };

    return {
        createRequest: async <T>(options: RequestOptions): Promise<T> => {
            const response = await request(options);

            return response.json();
        },
        createEmptyRequest: async (options: RequestOptions): Promise<void> => {
            await request(options);
        },
    };
};

import {NetworkError} from '~/lib/backend';

export const getSearchErrorMessage = (error: Error) => error instanceof NetworkError
    ? 'Could not connect. Check your internet connection and try again.'
    : 'Could not load shows. Try again.';

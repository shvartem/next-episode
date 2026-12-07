import {useSyncExternalStore} from 'react';
import type {SSEStore} from '../core/createSSE';

export const useSSE = <T>({subscribe, getSnapshot}: SSEStore<T>): T =>
    useSyncExternalStore(subscribe, getSnapshot);

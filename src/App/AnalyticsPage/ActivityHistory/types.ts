import type {UserGroup} from '../types';

export interface Props {
    group: UserGroup;
}

export interface HistoryEvent {
    id: number;
    timestamp: string;
    time: string;
    title: string;
    details?: string;
    isError: boolean;
}

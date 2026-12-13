import type {Props} from '../types';
import {formatEvent} from './utils/formatEvent';
import {formatTimestamp} from './utils/formatTimestamp';

export function useActivityHistory({group}: Props) {
    return group.events.map((event, index) => ({
        ...formatEvent(event),
        id: index,
        timestamp: event.timestamp,
        time: formatTimestamp(event.timestamp),
    }));
}

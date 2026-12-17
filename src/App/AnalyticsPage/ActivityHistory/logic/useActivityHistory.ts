import type {Props} from '../types';
import {groupEventsByDate} from './utils/groupEventsByDate';

export function useActivityHistory({group}: Props) {
    return groupEventsByDate(group.events.toReversed());
}

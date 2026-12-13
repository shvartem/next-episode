import {useEffect, useMemo} from 'react';
import debounce from 'debounce';
import {track} from './track';

export function useInputAnalytics(field: 'search' | 'email') {
    const report = useMemo(() => debounce((empty: boolean) => {
        track({name: 'input_edited', properties: {field, empty}});
    }, 300), [field]);

    useEffect(() => () => report.flush(), [report]);

    return {
        handleEdit: (event: React.ChangeEvent<HTMLInputElement>) => report(!event.currentTarget.value),
        flush: () => report.flush(),
    };
}

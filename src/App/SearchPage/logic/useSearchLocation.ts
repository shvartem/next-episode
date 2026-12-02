import {useState} from 'react';
import {useLocation, useNavigationType} from 'react-router';

export const useSearchLocation = () => {
    const {key: locationKey} = useLocation();
    const [initialLocationKey] = useState(locationKey);
    const isHistoryNavigation = useNavigationType() === 'POP';

    return {
        locationKey,
        isHistoryNavigation,
        shouldLoadByLocation: locationKey === initialLocationKey || isHistoryNavigation,
    };
};

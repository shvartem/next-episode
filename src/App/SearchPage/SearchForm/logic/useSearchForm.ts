import {useInputAnalytics} from '~/lib/analytics';
import type {Props} from '../types';

export const useSearchForm = (props: Props) => {
    const {handleEdit, flush} = useInputAnalytics('search');

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        handleEdit(event);
        props.onChange(event.currentTarget.value);
    };

    return {handleChange, flush};
};

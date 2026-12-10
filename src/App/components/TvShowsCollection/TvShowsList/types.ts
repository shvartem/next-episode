import type {ReactNode} from 'react';
import type {Show} from '../../../../../shared/shows';

export interface Props {
    className?: string;
    list: Show[];
    renderCard: (show: Show) => ReactNode;
}

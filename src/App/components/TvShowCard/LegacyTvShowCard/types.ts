import type {ReactNode} from 'react';
import type {Show} from '../../../../../shared/shows';

export interface Props {
    className?: string;
    card: Show;
    favoriteAction: ReactNode;
}

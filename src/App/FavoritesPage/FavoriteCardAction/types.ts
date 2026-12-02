import type {Show} from '../../../../shared/shows';

export interface Props {
    show: Show;
    onClick: (show: Show) => Promise<void>;
}

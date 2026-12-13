import type {ComponentProps} from 'react';

export interface Props extends ComponentProps<'button'> {
    /** Defaults to 'button' when omitted. */
    type?: ComponentProps<'button'>['type'];
}

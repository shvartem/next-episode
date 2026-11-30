import {useToastStore} from '~/stores/toastStore';
import type {ToastTone} from '~/stores/toastStore';

export function toastNotify(message: string, durationMs: number, tone: ToastTone = 'neutral'): void {
    const toast = {message, tone};
    useToastStore.setState({toast});

    setTimeout(() => {
        if (useToastStore.getState().toast === toast) {
            useToastStore.setState({toast: null});
        }
    }, durationMs);
}

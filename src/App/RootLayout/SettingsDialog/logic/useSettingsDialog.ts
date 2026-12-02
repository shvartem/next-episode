import {useId, useRef} from 'react';
import type {ChangeEvent} from 'react';
import {useSettingsStore} from '~/stores/settingsStore';

export const useSettingsDialog = () => {
    const isNewCardDesign = useSettingsStore((state) => state.isNewCardDesign);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const dialogId = useId();
    const titleId = useId();

    const openSettings = () => {
        dialogRef.current?.showModal();
    };

    const handleCardDesignChange = (event: ChangeEvent<HTMLInputElement>) => {
        useSettingsStore.setState({isNewCardDesign: event.currentTarget.checked});
    };

    return {dialogRef, dialogId, titleId, openSettings, isNewCardDesign, handleCardDesignChange};
};

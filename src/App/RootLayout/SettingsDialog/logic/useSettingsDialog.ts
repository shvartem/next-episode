import {useId, useRef, useState} from 'react';
import type {ChangeEvent} from 'react';
import {useFeatureFlag} from '~/lib/backend';
import {setNewCardDesign} from './tasks/setNewCardDesign';

export const useSettingsDialog = () => {
    const isNewCardDesign = useFeatureFlag('isNewCardDesign');
    const [isSaving, setIsSaving] = useState(false);
    const [hasSaveError, setHasSaveError] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const dialogId = useId();
    const titleId = useId();

    const openSettings = () => {
        dialogRef.current?.showModal();
    };

    const handleCardDesignChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const enabled = event.currentTarget.checked;

        setIsSaving(true);
        setHasSaveError(false);

        try {
            await setNewCardDesign(enabled);
        } catch {
            setHasSaveError(true);
        } finally {
            setIsSaving(false);
        }
    };

    return {dialogRef, dialogId, titleId, openSettings, isNewCardDesign, isSaving, hasSaveError, handleCardDesignChange};
};

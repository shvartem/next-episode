import {useId, useRef, useState} from 'react';
import type {ChangeEvent} from 'react';
import {useFeatureFlag} from '~/stores/featureFlagsStore';
import {setNewCardDesign} from './tasks/setNewCardDesign';

export const useSettingsDialog = () => {
    const isNewCardDesign = useFeatureFlag('isNewCardDesign');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isError, setIsError] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const dialogId = useId();
    const titleId = useId();

    const openSettings = () => {
        dialogRef.current?.showModal();
    };

    const handleCardDesignChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const {checked} = event.currentTarget;

        setIsSubmitting(true);
        setIsError(false);

        try {
            await setNewCardDesign(checked);
        } catch {
            setIsError(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        dialogRef,
        dialogId,
        titleId,
        openSettings,
        isNewCardDesign,
        isSubmitting,
        isError,
        handleCardDesignChange,
    };
};

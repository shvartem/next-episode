import {track} from '~/lib/analytics';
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
        track({name: 'settings_opened', properties: {}});
    };

    const handleClose = () => {
        track({name: 'settings_closed', properties: {}});
    };

    const handleCardDesignChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const {checked} = event.currentTarget;

        const design = checked ? 'new' : 'legacy';
        setIsSubmitting(true);
        setIsError(false);

        try {
            await setNewCardDesign(checked);
            track({name: 'card_design_changed', properties: {design}});
        } catch {
            track({name: 'card_design_failed', properties: {design}});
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
        handleClose,
        isNewCardDesign,
        isSubmitting,
        isError,
        handleCardDesignChange,
    };
};

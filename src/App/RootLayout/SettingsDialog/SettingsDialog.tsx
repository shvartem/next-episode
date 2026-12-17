import {useSettingsDialog} from './logic/useSettingsDialog';

import styles from './SettingsDialog.module.css';

export const SettingsDialog = () => {
    const {dialogRef, dialogId, titleId, openSettings, handleClose, isNewCardDesign, isSubmitting, isError, handleCardDesignChange} =
        useSettingsDialog();

    return (
        <>
            <button
                className={styles.trigger}
                type="button"
                aria-label="Settings"
                aria-haspopup="dialog"
                aria-controls={dialogId}
                onClick={openSettings}
            >
                <span aria-hidden="true">⚙︎</span>
            </button>

            <dialog onClose={handleClose} id={dialogId} ref={dialogRef} aria-labelledby={titleId} className={styles.dialog}>
                <h2 id={titleId} className={styles.title}>
                    Settings
                </h2>

                <label className={styles.cardDesign}>
                    <span>New card design</span>

                    <input
                        className={styles.switch}
                        type="checkbox"
                        role="switch"
                        checked={isNewCardDesign}
                        disabled={isSubmitting}
                        onChange={handleCardDesignChange}
                    />
                </label>

                {isError && <p role="alert">Could not update the card design. Try again.</p>}

                <form method="dialog" className={styles.actions}>
                    <button type="submit">Close</button>
                </form>
            </dialog>
        </>
    );
};

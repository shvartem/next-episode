import {useSettingsDialog} from './logic/useSettingsDialog';

import styles from './SettingsDialog.module.css';

export const SettingsDialog = () => {
    const {dialogRef, dialogId, titleId, openSettings, isNewCardDesign, handleCardDesignChange} = useSettingsDialog();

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

            <dialog id={dialogId} ref={dialogRef} aria-labelledby={titleId} className={styles.dialog}>
                <h2 id={titleId} className={styles.title}>Settings</h2>

                <label className={styles.cardDesignToggle}>
                    <input type="checkbox" checked={isNewCardDesign} onChange={handleCardDesignChange} />
                    New card design
                </label>

                <form method="dialog" className={styles.actions}>
                    <button type="submit">Close</button>
                </form>
            </dialog>
        </>
    );
};

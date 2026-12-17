import {NavLink, Outlet} from 'react-router';

import {useRootLayout} from './logic/useRootLayout';
import {SettingsDialog} from './SettingsDialog/SettingsDialog';
import {Toast} from './Toast/Toast';

import styles from './RootLayout.module.css';

export const RootLayout = () => {
    const {favoritesLabel, loginState, email, isLoggingOut, handleLogout, showAnalytics, showSettings, showLogin} = useRootLayout();

    return (
        <div className={styles.layout}>
            <header className={styles.header}>
                <nav className={styles.navigation}>
                    <NavLink to="/" end>Home</NavLink>
                    {showAnalytics && <NavLink to="/analytics">Analytics</NavLink>}
                    {email && <NavLink to="/favorites">{favoritesLabel}</NavLink>}

                    {email ? (
                        <>
                            <span className={styles.email}>{email}</span>
                            <button type="button" disabled={isLoggingOut} onClick={handleLogout}>Log out</button>
                        </>
                    ) : null}

                    {showLogin && (
                        <NavLink to="/login" state={loginState}>Log in</NavLink>
                    )}
                </nav>

                {showSettings && <SettingsDialog />}
            </header>

            <Outlet />
            <Toast />
        </div>
    );
};

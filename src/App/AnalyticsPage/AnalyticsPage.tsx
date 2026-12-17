import {useAnalyticsPage} from './logic/useAnalyticsPage';
import {UserList} from './UserList/UserList';
import {ActivityHistory} from './ActivityHistory/ActivityHistory';
import styles from './AnalyticsPage.module.css';

export function AnalyticsPage() {
    const {isRestoringSession, isLoggedIn, canReadAnalytics, status, users, selected, retry} = useAnalyticsPage();

    if (isRestoringSession) {
        return <main><p role="status">Восстановление сессии…</p></main>;
    }

    if (!isLoggedIn) {
        return <main>Log in to view analytics.</main>;
    }

    if (!canReadAnalytics) {
        return <main>Access denied.</main>;
    }

    const renderContent = () => {
        if (status === 'loading') {
            return <progress aria-label="Загрузка аналитики" />;
        }

        if (status === 'error') {
            return (
                <div role="alert">
                    <p>Не удалось загрузить аналитику.</p>
                    <button onClick={retry}>Повторить</button>
                </div>
            );
        }

        if (!selected) {
            return <p>Пока нет данных об активности</p>;
        }

        return (
            <div className={styles.columns}>
                <UserList users={users} />
                <ActivityHistory key={selected.id} group={selected} />
            </div>
        );
    };

    return (
        <main className={styles.page}>
            <h1>Аналитика</h1>
            {renderContent()}
        </main>
    );
}

import {useAnalyticsPage} from './logic/useAnalyticsPage';
import {UserList} from './UserList/UserList';
import {ActivityHistory} from './ActivityHistory/ActivityHistory';
import styles from './AnalyticsPage.module.css';

export function AnalyticsPage() {
    const {status, users, selected, retry} = useAnalyticsPage();

    const renderContent = () => {
        if (status === 'loading') {
            return <progress aria-label="Loading analytics" />;
        }

        if (status === 'error') {
            return (
                <div role="alert">
                    <p>Could not load analytics.</p>
                    <button onClick={retry}>Try again</button>
                </div>
            );
        }

        if (!selected) {
            return <p>No analytics data yet</p>;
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
            <h1>Analytics</h1>
            {renderContent()}
        </main>
    );
}

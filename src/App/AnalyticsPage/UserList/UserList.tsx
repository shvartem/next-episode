import type {Props} from './types';
import styles from './UserList.module.css';

export function UserList({users}: Props) {
    return (
        <section>
            <h2>Пользователи</h2>

            <div className={styles.users}>
                {users.map(group => (
                    <button
                        key={group.id}
                        title={group.id}
                        aria-pressed={group.isSelected}
                        onClick={group.onSelect}
                    >
                        {group.label}
                        <span>{group.count}</span>
                    </button>
                ))}
            </div>
        </section>
    );
}

import type {Props} from './types';
import {useActivityHistory} from './logic/useActivityHistory';
import styles from './ActivityHistory.module.css';

export function ActivityHistory(props: Props) {
    const days = useActivityHistory(props);

    return (
        <section className={styles.history}>
            <h2>История действий · {props.group.label}</h2>

            {days.map(({day, items}) => (
                <section key={day}>
                    <h3>{day}</h3>

                    <ol>
                        {items.map(event => (
                            <li key={event.id} className={event.isError ? styles.error : undefined}>
                                <time dateTime={event.timestamp}>{event.time}</time>

                                <div>
                                    <strong>{event.title}</strong>
                                    {event.details && <div>{event.details}</div>}
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            ))}
        </section>
    );
}

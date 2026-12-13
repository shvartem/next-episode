import type {Props} from './types';
import {useActivityHistory} from './logic/useActivityHistory';
import styles from './ActivityHistory.module.css';

export function ActivityHistory(props: Props) {
    const events = useActivityHistory(props);

    return (
        <section>
            <h2>Activity history · {props.group.label}</h2>

            <ol className={styles.history}>
                {events.map(event => (
                    <li key={event.id}>
                        <time dateTime={event.timestamp}>{event.time}</time>

                        <div>
                            <strong>{event.title}</strong>
                            {event.details && <div>{event.details}</div>}
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}

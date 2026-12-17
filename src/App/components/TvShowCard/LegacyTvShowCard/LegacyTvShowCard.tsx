import clsx from 'clsx';

import type {Props} from './types';
import {useLegacyTvShowCard} from './logic/useLegacyTvShowCard';

import styles from './LegacyTvShowCard.module.css';

export const LegacyTvShowCard = (props: Props) => {
    const {className, favoriteAction} = props;

    const {
        handleShowClick,
        name, url, posterUrl, posterAlt, details, rating, hasRating, genres, hasGenres, summary,
    } = useLegacyTvShowCard(props);

    return (
        <article className={clsx(styles.root, className)}>
            {posterUrl ? (
                <img className={styles.poster} src={posterUrl} alt={posterAlt} loading="lazy" />
            ) : (
                <div className={clsx(styles.poster, styles.noPoster)}>No poster</div>
            )}

            <div className={styles.content}>
                <div className={styles.heading}>
                    <h2 className={styles.name}>
                        <a href={url} onClick={handleShowClick} target="_blank" rel="noreferrer">
                            {name}
                        </a>
                    </h2>

                    {favoriteAction}
                </div>

                {details && <p className={styles.details}>{details}</p>}
                {hasRating && <p className={styles.rating}>Rating: {rating}</p>}

                {hasGenres && (
                    <ul className={styles.genres}>
                        {genres.map((genre) => (
                            <li key={genre} className={styles.genre}>
                                {genre}
                            </li>
                        ))}
                    </ul>
                )}

                {summary && <p className={styles.summary}>{summary}</p>}
            </div>
        </article>
    );
};

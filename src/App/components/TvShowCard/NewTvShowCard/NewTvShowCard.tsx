import clsx from 'clsx';

import {useNewTvShowCard} from './logic/useNewTvShowCard';
import type {Props} from './types';

import styles from './NewTvShowCard.module.css';

export const NewTvShowCard = (props: Props) => {
    const {className, favoriteAction} = props;
    const {
        handleShowClick,
        name, url, posterUrl, posterAlt, details, premiereCountry, rating, hasRating, genres, hasGenres, summary,
    } = useNewTvShowCard(props);

    return (
        <article className={clsx(styles.root, className)}>
            <div className={styles.artwork}>
                {posterUrl ? (
                    <img className={styles.poster} src={posterUrl} alt={posterAlt} loading="lazy" />
                ) : (
                    <span>No poster</span>
                )}

                <div className={styles.favoriteAction}>{favoriteAction}</div>
            </div>

            <div className={styles.content}>
                <h2 className={styles.name}>
                    <a href={url} onClick={handleShowClick} target="_blank" rel="noreferrer">{name}</a>
                </h2>

                {details && <p className={styles.details}>{details}</p>}
                {premiereCountry && <p className={styles.details}>Premiere country: {premiereCountry}</p>}
                {hasRating && <p className={styles.rating}>Rating: {rating}</p>}

                {hasGenres && (
                    <ul className={styles.genres}>
                        {genres.map((genre) => <li key={genre} className={styles.genre}>{genre}</li>)}
                    </ul>
                )}

                {summary && <p className={styles.summary}>{summary}</p>}
            </div>
        </article>
    );
};

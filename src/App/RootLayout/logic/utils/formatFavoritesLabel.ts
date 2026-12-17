export const formatFavoritesLabel = (count: number | undefined) =>
    count === undefined ? 'Favorites' : `Favorites (${count})`;

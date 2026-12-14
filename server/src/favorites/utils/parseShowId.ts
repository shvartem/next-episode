export function parseShowId(value: string): number | null {
    const showId = Number(value);

    if (!/^\d+$/.test(value) || !Number.isSafeInteger(showId) || showId < 1) {
        return null;
    }

    return showId;
}

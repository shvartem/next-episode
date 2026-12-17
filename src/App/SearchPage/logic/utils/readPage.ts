export const readPage = (value: string | null) => {
    if (!value || !/^\d+$/.test(value)) {
        return 1;
    }

    const page = Number(value);

    return Number.isSafeInteger(page) && page > 0 ? page : 1;
};

export function getRequestTarget(path: string, query: Record<string, unknown>): string {
    const params = new URLSearchParams();

    for (const key of ['q', 'genre', 'page']) {
        const value = query[key];

        if (typeof value === 'string') {
            params.set(key, value);
        }
    }

    return params.size ? `${path}?${params}` : path;
}

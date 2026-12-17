export function parseEnabled(value: unknown): boolean | null {
    if (value !== 'true' && value !== 'false') {
        return null;
    }

    return value === 'true';
}

export function getHttpLogLevel(status: number) {
    if (status >= 500) {
        return 'ERROR';
    }

    if (status >= 400) {
        return 'WARN';
    }

    return 'OK';
}

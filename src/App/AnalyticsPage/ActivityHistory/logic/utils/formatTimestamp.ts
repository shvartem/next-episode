const formatter = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium', timeStyle: 'medium', hourCycle: 'h23'});

export function formatTimestamp(timestamp: string) {
    return formatter.format(new Date(timestamp));
}

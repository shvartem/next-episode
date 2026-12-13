const dateFormatter = new Intl.DateTimeFormat('ru-RU', {dateStyle: 'long'});
const timeFormatter = new Intl.DateTimeFormat('ru-RU', {timeStyle: 'medium', hourCycle: 'h23'});

export function formatTimestamp(timestamp: string) {
    const date = new Date(timestamp);

    return {day: dateFormatter.format(date), time: timeFormatter.format(date)};
}

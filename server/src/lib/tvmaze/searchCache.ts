import type {Show} from '../../../../shared/shows.ts';
import {log} from '../logger/log.ts';

const TTL = 5 * 60 * 1000;

interface Entry {
    result: Promise<Show[]>;
    expiresAt: number;
}

const cache: Record<string, Entry> = {};

export function getCachedSearch(url: URL, load: (url: URL) => Promise<Show[]>): Promise<Show[]> {
    const key = url.href;
    const existing = cache[key];

    if (existing && existing.expiresAt > Date.now()) {
        const state = existing.expiresAt === Infinity ? 'JOIN pending request' : 'HIT';
        log('INFO', 'CACHE', `${state} ${url.search}`);

        return existing.result;
    }

    log('INFO', 'TVmaze', `Cache miss | GET ${url.pathname}${url.search}`);
    const started = performance.now();
    const entry: Entry = {result: load(url), expiresAt: Infinity};
    cache[key] = entry;

    entry.result.then((shows) => {
        entry.expiresAt = Date.now() + TTL;
        log('OK', 'TVmaze', `${url.search} | ${shows.length} shows | ${Math.round(performance.now() - started)} ms`);

        setTimeout(() => {
            if (cache[key] === entry) {
                delete cache[key];
            }
        }, TTL).unref();
    }, (error: unknown) => {
        delete cache[key];
        const reason = error instanceof Error && error.cause instanceof Error ? error.cause : error;
        log('ERROR', 'TVmaze', `${url.search} | ${String(reason)}`);
    });

    return entry.result;
}

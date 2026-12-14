import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {SearchResult} from '../../shared/shows.ts';
import {show, tvMazeShow} from './favoriteShowFixture.ts';
import {setupTestServer} from './setupTestServer.ts';

const apiUrl = setupTestServer();
const request = globalThis.fetch;

test('invalid search parameters are rejected before contacting TVmaze', async t => {
    const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json([]));
    const queries = [
        'q=', 'q=++', 'q=a&q=b', 'q=a&genre=Drama&genre=Comedy', 'q=a&page=1&page=2',
        'q=a&page=', 'q=a&page=0', 'q=a&page=-1', 'q=a&page=1.5', 'q=a&page=1e2', 'q=a&page=9007199254740992',
    ];

    for (const query of queries) {
        const response = await request(apiUrl(`/shows?${query}`));
        assert.equal(response.status, 400, query);
        assert.deepEqual(await response.json(), {error: 'Invalid search parameters'});
    }

    assert.equal(upstream.mock.callCount(), 0);
});

test('search trims the query and returns the first page by default or the last available page', async t => {
    const data = [1, 2, 3, 4].map(id => ({show: {...tvMazeShow, id, name: `Show ${id}`}}));

    t.mock.method(globalThis, 'fetch', async (url: URL) => {
        assert.equal(url.searchParams.get('q'), 'sample');

        return Response.json(data);
    });

    const first = await request(apiUrl('/shows?q=+sample+'));
    const last = await request(apiUrl('/shows?q=sample&page=99'));
    assert.equal((await first.json() as SearchResult).page, 1);

    assert.deepEqual(await last.json(), {
        items: [{...show, id: 4, name: 'Show 4'}],
        genres: [{name: 'Drama', count: 4}],
        totalCount: 4,
        page: 2,
        pagesCount: 2,
    });
});

test('an unmatched genre keeps the full counts while an empty search has none', async t => {
    const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json([]));
    upstream.mock.mockImplementationOnce(async () => Response.json([{show: tvMazeShow}]));
    const empty = {items: [], genres: [], totalCount: 0, page: 1, pagesCount: 0};

    const filtered = await request(apiUrl('/shows?q=filtered&genre=Comedy&page=2'));
    assert.deepEqual(await filtered.json(), {...empty, genres: [{name: 'Drama', count: 1}], totalCount: 1});

    const result = await request(apiUrl('/shows?q=empty&page=2'));
    assert.deepEqual(await result.json(), empty);
});

import assert from 'node:assert/strict';
import {test} from 'node:test';
import {favoritesPresenter} from '../src/favorites/favoritesPresenter.ts';
import {createSession} from '../src/auth/tasks/createSession.ts';
import {setupTestServer} from './setupTestServer.ts';

const url = setupTestServer();
const request = globalThis.fetch;

test('unmatched API routes return a JSON 404', async () => {
    for (const [path, method] of [['/unknown', 'GET'], ['/session', 'PATCH']]) {
        const result = await request(url(path), {method});
        assert.equal(result.status, 404);
        assert.deepEqual(await result.json(), {error: 'Not found'});
    }
});

test('invalid JSON and oversized requests return JSON errors', async () => {
    for (const [path, limit] of [['/session', 100], ['/analytics', 2]] as const) {
        const headers = {'Content-Type': 'application/json'};
        const invalid = await request(url(path), {method: 'POST', headers, body: '{'});
        assert.equal(invalid.status, 400);
        assert.deepEqual(await invalid.json(), {error: 'Invalid JSON'});
        const body = JSON.stringify({value: 'x'.repeat(limit * 1024)});
        const large = await request(url(path), {method: 'POST', headers, body});
        assert.equal(large.status, 413);
        assert.deepEqual(await large.json(), {error: 'Payload too large'});
    }
});

test('unexpected presenter errors return 500 without exposing details', async t => {
    const {token} = createSession('errors@example.com');
    t.mock.method(favoritesPresenter, 'add', async () => { throw new Error('internal details'); });
    const result = await request(url('/favorites/123'), {
        method: 'PUT',
        headers: {Authorization: `Bearer ${token}`},
    });
    assert.equal(result.status, 500);
    assert.deepEqual(await result.json(), {error: 'Internal server error'});
});

test('invalid upstream JSON, shape and network errors return 502', async t => {
    const upstream = t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
    upstream.mock.mockImplementationOnce(async () => new Response('{'));
    upstream.mock.mockImplementationOnce(async () => Response.json([null]));

    for (const q of ['bad-json', 'bad-shape', 'offline']) {
        const result = await request(url('/shows?q=' + q));
        assert.equal(result.status, 502);
        assert.deepEqual(await result.json(), {error: 'Unable to load shows'});
    }
});

test('TVmaze error responses cancel the body and preserve the API status', async t => {
    const {token} = createSession('tvmaze-errors@example.com');
    const headers = {Authorization: `Bearer ${token}`};
    const upstream = t.mock.method(globalThis, 'fetch');

    for (const [upstreamStatus, apiStatus] of [[404, 404], [503, 502]]) {
        const cancel = t.mock.fn(() => {
            if (upstreamStatus === 503) {
                throw new Error('Already closed');
            }
        });
        const body = new ReadableStream({cancel});
        upstream.mock.mockImplementationOnce(async () => new Response(body, {status: upstreamStatus}));

        const result = await request(url('/favorites/123'), {method: 'PUT', headers});
        assert.equal(result.status, apiStatus);
        assert.deepEqual(await result.json(), {error: apiStatus === 404 ? 'Show not found' : 'Unable to load show'});
        assert.equal(cancel.mock.callCount(), 1);
    }
});

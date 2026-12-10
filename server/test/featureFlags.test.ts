import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createFeatureFlagsStore} from '../src/featureFlags/featureFlagsStore.ts';
import {setupTestServer} from './setupTestServer.ts';

const apiUrl = setupTestServer();
const flagUrl = (query = '?enabled=true') => apiUrl('/feature-flags/set/isNewCardDesign' + query);

test('flags are independent and subscribers receive only actual changes', () => {
    const store = createFeatureFlagsStore({first: false, second: true});
    const snapshots: Record<string, boolean>[] = [];
    const unsubscribe = store.subscribe((snapshot) => snapshots.push(snapshot));

    assert.equal(store.set('first', true), true);
    assert.equal(store.set('first', true), true);
    assert.equal(store.set('missing', true), false);
    assert.equal(store.set('second', false), true);
    unsubscribe();
    assert.equal(store.set('first', false), true);
    assert.deepEqual(snapshots, [{first: true, second: true}, {first: true, second: false}]);
    assert.deepEqual(store.readAll(), {first: false, second: false});
});

test('the feature flag list returns the default snapshot', async () => {
    const result = await fetch(apiUrl('/feature-flags'));
    assert.equal(result.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await result.json(), {isNewCardDesign: false});
});

test('invalid, speculative and HEAD requests leave flags unchanged', async () => {
    for (const query of ['', '?enabled=yes', '?enabled=true&enabled=false']) {
        assert.equal((await fetch(flagUrl(query))).status, 400);
    }

    assert.equal((await fetch(apiUrl('/feature-flags/set/toString?enabled=true'))).status, 404);
    assert.equal((await fetch(flagUrl(), {method: 'HEAD'})).status, 405);
    assert.equal((await fetch(flagUrl(), {headers: {'Sec-Purpose': 'prefetch'}})).status, 403);
    assert.deepEqual(await (await fetch(apiUrl('/feature-flags'))).json(), {isNewCardDesign: false});
});

async function connect(signal: AbortSignal) {
    const response = await fetch(apiUrl('/events'), {signal});
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /^text\/event-stream\b/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.ok(response.body);
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';

    return async () => {
        while (!buffer.includes('\n\n')) {
            const {value, done} = await reader.read();
            assert.ok(!done);
            buffer += value;
        }

        const end = buffer.indexOf('\n\n');
        const frame = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        assert.match(frame, /^data: /);

        return JSON.parse(frame.slice('data: '.length));
    };
}

test('SSE sends the initial snapshot and broadcasts updates to multiple clients', {timeout: 5000}, async t => {
    const snapshotMessage = (enabled: boolean) => ({
        type: 'featureFlags.snapshot',
        payload: {isNewCardDesign: enabled},
    });
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, t.signal]);

    try {
        const first = await connect(signal);
        const second = await connect(signal);
        assert.deepEqual(await first(), snapshotMessage(false));
        assert.deepEqual(await second(), snapshotMessage(false));

        const write = await fetch(flagUrl(), {signal, headers: {'Sec-Fetch-Site': 'cross-site'}});
        assert.equal(write.status, 200);
        assert.deepEqual(await write.json(), {name: 'isNewCardDesign', enabled: true});
        assert.deepEqual(await first(), snapshotMessage(true));
        assert.deepEqual(await second(), snapshotMessage(true));

        const late = await connect(signal);
        assert.deepEqual(await late(), snapshotMessage(true));
        assert.equal((await fetch(flagUrl('?enabled=false'), {signal})).status, 200);
        assert.deepEqual(await first(), snapshotMessage(false));
        assert.deepEqual(await second(), snapshotMessage(false));
    } finally {
        controller.abort();
    }
});

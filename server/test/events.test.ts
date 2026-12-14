import assert from 'node:assert/strict';
import {EventEmitter, once} from 'node:events';
import {test} from 'node:test';
import type {Request, Response} from 'express';
import {createSession} from '../src/auth/tasks/createSession.ts';
import {streamEvents} from '../src/events/streamEvents.ts';
import {featureFlagsStore} from '../src/featureFlags/featureFlagsStore.ts';
import {setupTestServer} from './setupTestServer.ts';

const apiUrl = setupTestServer();
const flagUrl = (query = '?enabled=true') => apiUrl('/feature-flags/set/isNewCardDesign' + query);

test('HEAD returns SSE headers without subscribing', async t => {
    const subscribe = t.mock.method(featureFlagsStore, 'subscribe');
    const response = await fetch(apiUrl('/events'), {method: 'HEAD'});
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /^text\/event-stream\b/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(subscribe.mock.callCount(), 0);
});

test('closing a client removes its subscription', {timeout: 5000}, async t => {
    const subscription = new EventEmitter();
    t.mock.method(featureFlagsStore, 'subscribe', () => () => subscription.emit('unsubscribe'));
    const closed = once(subscription, 'unsubscribe', {signal: t.signal});
    const controller = new AbortController();
    const response = await fetch(apiUrl('/events'), {signal: controller.signal});
    assert.equal(response.status, 200);
    controller.abort();
    await closed;
});

test('SSE closes a connection when the write buffer fills', t => {
    const destroy = t.mock.fn();
    const res = Object.assign(new EventEmitter(), {
        type: () => res,
        set: () => res,
        write: () => false,
        destroy,
    });

    try {
        streamEvents({} as Request, res as unknown as Response, assert.fail);
        assert.equal(destroy.mock.callCount(), 1);
    } finally {
        res.emit('close');
    }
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

        const {token} = createSession('admin@example.com');
        const headers = {Authorization: `Bearer ${token}`};
        const write = await fetch(flagUrl(), {signal, headers: {...headers, 'Sec-Fetch-Site': 'cross-site'}});
        assert.equal(write.status, 200);
        assert.deepEqual(await write.json(), {name: 'isNewCardDesign', enabled: true});
        assert.deepEqual(await first(), snapshotMessage(true));
        assert.deepEqual(await second(), snapshotMessage(true));

        const late = await connect(signal);
        assert.deepEqual(await late(), snapshotMessage(true));
        assert.equal((await fetch(flagUrl('?enabled=false'), {signal, headers})).status, 200);
        assert.deepEqual(await first(), snapshotMessage(false));
        assert.deepEqual(await second(), snapshotMessage(false));
    } finally {
        controller.abort();
    }
});

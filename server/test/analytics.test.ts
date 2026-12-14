import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {analyticsStore} from '../src/analytics/analyticsStore.ts';
import {createSession} from '../src/auth/tasks/createSession.ts';
import {deleteSession} from '../src/auth/tasks/deleteSession.ts';
import {setupTestServer} from './setupTestServer.ts';

const url = setupTestServer();

function send(event: unknown, headers: Record<string, string> = {}) {
    return fetch(url('/analytics'), {
        method: 'POST',
        headers: {...headers, 'Content-Type': 'application/json'},
        body: JSON.stringify(event),
    });
}

test('analytics accepts anonymous events and rejects unexpected input values', async () => {
    const properties = {field: 'email', empty: false};
    const event = {name: 'input_edited', properties};

    assert.equal((await send(event)).status, 204);
    assert.equal((await send({...event, properties: {...properties, value: 'test@example.com'}})).status, 400);
    assert.equal((await send({...event, name: 'unknown'})).status, 400);
    assert.equal((await send({...event, properties: {field: 'email', empty: 'false'}})).status, 400);

    const events = analyticsStore.getAll();
    assert.equal(events.length, 1);
    assert.deepEqual(events[0].properties, properties);
    assert.ok(Number.isFinite(Date.parse(events[0].timestamp)));

    const response = await fetch(url('/analytics'));

    if ((process.env.NODE_ENV ?? 'development') === 'development') {
        assert.deepEqual(await response.json(), events);
    } else {
        assert.equal(response.status, 404);
    }
});

test('analytics links visits and accounts without storing credentials', async () => {
    const visitorId = randomUUID();
    const event = {name: 'page_viewed', properties: {screen: 'search'}};
    const email = 'guest@example.com';
    const first = createSession(email);
    const second = createSession(email);
    const other = createSession('other@example.com');

    assert.equal((await send(event, {'X-Visitor-Id': email})).status, 400);

    for (const session of [first, second, other]) {
        const headers = {'X-Visitor-Id': visitorId, Authorization: `Bearer ${session.token}`};
        assert.equal((await send(event, headers)).status, 204);
        deleteSession(session.token);
    }

    await send(event, {'X-Visitor-Id': visitorId, Authorization: `Bearer ${first.token}`});

    const events = analyticsStore.getAll().filter(item => item.visitorId === visitorId);
    assert.equal(events.length, 4);
    assert.ok(events[0].userId);
    assert.equal(events[0].userId, events[1].userId);
    assert.notEqual(events[0].userId, events[2].userId);
    assert.equal(events[3].userId, null);
    assert.ok(!JSON.stringify(events).includes(email));
    assert.ok(!JSON.stringify(events).includes(first.token));
});

test('analytics requires positive pages and show IDs but accepts zero results', async () => {
    const invalid = [
        {name: 'search_started', properties: {page: 0}},
        {name: 'search_completed', properties: {page: 0, totalCount: 0}},
        {name: 'search_failed', properties: {page: 0, reason: 'network'}},
        {name: 'pagination_changed', properties: {from: 0, to: 1, via: 'next'}},
        {name: 'pagination_changed', properties: {from: 1, to: 0, via: 'previous'}},
        {name: 'show_link_clicked', properties: {showId: 0, screen: 'search', design: 'new'}},
        {name: 'favorite_updated', properties: {showId: 0, action: 'add'}},
    ];
    const headers = {'X-Visitor-Id': randomUUID()};

    for (const event of invalid) {
        assert.equal((await send(event, headers)).status, 400, event.name);
    }

    const empty = {name: 'search_completed', properties: {page: 1, totalCount: 0}};
    assert.equal((await send(empty, headers)).status, 204);
    const saved = analyticsStore.getAll().filter(item => item.visitorId === headers['X-Visitor-Id']);
    assert.equal(saved.length, 1);
    assert.deepEqual(saved[0].properties, empty.properties);
});

test('analytics keeps the latest 10000 events in order', () => {
    for (let page = 1; page <= 10_001; page++) {
        analyticsStore.add({name: 'search_started', properties: {page}}, {visitorId: null, userId: null});
    }

    const events = analyticsStore.getAll();
    assert.equal(events.length, 10_000);
    assert.deepEqual(events[0].properties, {page: 2});
    assert.deepEqual(events.at(-1)?.properties, {page: 10_001});
});

import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {StoredAnalyticsEvent} from '#/shared/analytics.ts';
import type {Session} from '#/shared/auth.ts';
import {setupTestServer} from './setupTestServer.ts';

const url = setupTestServer();

async function login(email: string, expectedAccess: boolean) {
    const response = await fetch(url('/session'), {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, canReadAnalytics: !expectedAccess, canManageFeatureFlags: !expectedAccess}),
    });
    const session = await response.json() as Session;
    assert.equal(session.canReadAnalytics, expectedAccess);
    assert.equal(session.canManageFeatureFlags, expectedAccess);
    const headers = {Authorization: `Bearer ${session.token}`};
    const restored = await fetch(url('/session'), {headers});
    assert.deepEqual(await restored.json(), session);

    return headers;
}

test('only active sessions with admin anywhere in the email can read analytics', async () => {
    const endpoint = url('/analytics');
    const event = {name: 'page_viewed', properties: {screen: 'search'}};
    const sent = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(event),
    });
    assert.equal(sent.status, 204);
    assert.equal((await fetch(endpoint)).status, 401);
    const regular = await login('user@example.com', false);
    assert.equal((await fetch(endpoint, {headers: regular})).status, 403);

    for (const email of ['siteADMIN42@example.com', 'user@admin.example']) {
        const headers = await login(email, true);
        const response = await fetch(endpoint, {headers});
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('cache-control'), 'no-store');
        const events = await response.json() as StoredAnalyticsEvent[];
        assert.equal(events.length, 1);
        assert.deepEqual(events[0].properties, event.properties);
        assert.equal(events[0].name, event.name);
        assert.equal(events[0].visitorId, null);
        assert.equal(events[0].userId, null);
        await fetch(url('/session'), {method: 'DELETE', headers});
        assert.equal((await fetch(endpoint, {headers})).status, 401);
    }
});

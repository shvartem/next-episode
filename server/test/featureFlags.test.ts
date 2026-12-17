import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createSession} from '../src/auth/tasks/createSession.ts';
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
    const {token} = createSession('admin@example.com');
    const headers = {Authorization: `Bearer ${token}`};

    for (const query of ['', '?enabled=yes', '?enabled=true&enabled=false']) {
        assert.equal((await fetch(flagUrl(query), {headers})).status, 400);
    }

    assert.equal((await fetch(apiUrl('/feature-flags/set/toString?enabled=true'), {headers})).status, 404);
    assert.equal((await fetch(flagUrl(), {method: 'HEAD'})).status, 405);
    assert.equal((await fetch(flagUrl(), {headers: {...headers, 'Sec-Purpose': 'prefetch'}})).status, 403);
    assert.deepEqual(await (await fetch(apiUrl('/feature-flags'))).json(), {isNewCardDesign: false});
});

test('both flag write routes require an active admin session', async () => {
    const regular = createSession('user@example.com');
    const admin = createSession('siteAdMiN42@example.com');
    const headers = {Authorization: `Bearer ${admin.token}`};
    const urls = [flagUrl(), apiUrl('/feature-flags/isNewCardDesign?enabled=true')];

    for (const url of urls) {
        const preflight = await fetch(url, {
            method: 'OPTIONS',
            headers: {'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'Authorization'},
        });
        assert.equal(preflight.status, 204);
        assert.equal(preflight.headers.get('access-control-allow-headers'), 'Authorization');
        assert.equal((await fetch(url)).status, 401);
        const denied = await fetch(url, {headers: {Authorization: `Bearer ${regular.token}`}});
        assert.equal(denied.status, 403);
        assert.deepEqual(await (await fetch(apiUrl('/feature-flags'))).json(), {isNewCardDesign: false});

        assert.equal((await fetch(url, {headers})).status, 200);
        assert.deepEqual(await (await fetch(apiUrl('/feature-flags'))).json(), {isNewCardDesign: true});
        assert.equal((await fetch(flagUrl('?enabled=false'), {headers})).status, 200);
    }

    await fetch(apiUrl('/session'), {method: 'DELETE', headers});
    assert.equal((await fetch(flagUrl(), {headers})).status, 401);
    assert.deepEqual(await (await fetch(apiUrl('/feature-flags'))).json(), {isNewCardDesign: false});
});

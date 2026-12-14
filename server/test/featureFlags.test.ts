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

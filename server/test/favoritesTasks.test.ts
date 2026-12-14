import assert from 'node:assert/strict';
import {test} from 'node:test';
import {favoritesStore} from '../src/favorites/favoritesStore.ts';
import {addFavorite} from '../src/favorites/tasks/addFavorite.ts';
import {getFavorites} from '../src/favorites/tasks/getFavorites.ts';
import {removeFavorite} from '../src/favorites/tasks/removeFavorite.ts';
import {show, tvMazeShow} from './favoriteShowFixture.ts';

test('concurrent additions preserve distinct shows and create each favorite once', async t => {
    const ownerId = 'concurrent@example.com';

    t.mock.method(globalThis, 'fetch', async (url: string) => {
        const id = Number(new URL(url).pathname.split('/').at(-1));

        return Response.json({...tvMazeShow, id});
    });

    const results = await Promise.all([123, 124, 123].map(id => addFavorite(ownerId, id)));
    const [first, second, duplicate] = results;

    assert.deepEqual([first?.created, duplicate?.created].sort(), [false, true]);
    assert.equal(second?.created, true);
    assert.deepEqual(getFavorites(ownerId), {items: [show, {...show, id: 124}], count: 2});
});

test('removing a missing favorite skips the store write', t => {
    const ownerId = 'missing@example.com';
    favoritesStore.setCollection(ownerId, {[show.id]: show});
    const write = t.mock.method(favoritesStore, 'setCollection');

    removeFavorite(ownerId, show.id + 1);

    assert.equal(write.mock.callCount(), 0);
    assert.deepEqual(getFavorites(ownerId), {items: [show], count: 1});
});

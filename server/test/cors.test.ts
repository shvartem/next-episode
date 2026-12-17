import assert from 'node:assert/strict';
import {test} from 'node:test';
import {setupTestServer} from './setupTestServer.ts';

const apiUrl = setupTestServer();
const origin = 'https://shvartem.github.io';

test('GitHub Pages can send session, favorites and analytics headers', async () => {
    const routes = [
        ['/session', 'GET', 'Authorization, Content-Type'],
        ['/session', 'POST', 'Authorization, Content-Type'],
        ['/session', 'DELETE', 'Authorization, Content-Type'],
        ['/favorites', 'GET', 'Authorization'],
        ['/favorites/123', 'PUT', 'Authorization'],
        ['/favorites/123', 'DELETE', 'Authorization'],
        ['/analytics', 'GET', 'Authorization, Content-Type, X-Visitor-Id'],
        ['/analytics', 'POST', 'Authorization, Content-Type, X-Visitor-Id'],
    ];

    for (const [path, method, headers] of routes) {
        const result = await fetch(apiUrl(path), {
            method: 'OPTIONS',
            headers: {
                Origin: origin,
                'Access-Control-Request-Method': method,
                'Access-Control-Request-Headers': headers.toLowerCase(),
            },
        });
        assert.equal(result.status, 204);
        assert.equal(result.headers.get('access-control-allow-origin'), origin);
        assert.ok(result.headers.get('access-control-allow-methods')?.split(', ').includes(method));
        assert.equal(result.headers.get('access-control-allow-headers'), headers);
    }
});

test('plain OPTIONS keeps the route-specific behavior without a requested method', async () => {
    const routes = [['/session', 200], ['/favorites/123', 401], ['/analytics', 204]] as const;

    for (const [path, status] of routes) {
        const response = await fetch(apiUrl(path), {method: 'OPTIONS'});
        assert.equal(response.status, status, path);
        assert.equal(response.headers.get('access-control-allow-methods'), path === '/analytics' ? 'GET, POST' : null);
    }
});

test('the origin header applies to search errors and event stream headers', async () => {
    const routes = [['/shows', 'GET', 400], ['/events', 'HEAD', 200]] as const;

    for (const [path, method, status] of routes) {
        const response = await fetch(apiUrl(path), {method, headers: {Origin: origin}});
        assert.equal(response.status, status);
        assert.equal(response.headers.get('access-control-allow-origin'), origin);
    }
});

import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {test} from 'node:test';
import {stripVTControlCharacters} from 'node:util';
import type {Request, Response} from 'express';
import {logRequest} from '../src/middleware/logRequest/logRequest.ts';
import {getHttpLogLevel} from '../src/middleware/logRequest/utils/getHttpLogLevel.ts';
import {getRequestTarget} from '../src/middleware/logRequest/utils/getRequestTarget.ts';

test('request logs include only allowed string parameters and encode values', () => {
    const query = {q: 'A & B', page: '2', genre: 'Drama', token: 'private'};
    assert.equal(getRequestTarget('/shows', query), '/shows?q=A+%26+B&genre=Drama&page=2');
    assert.equal(getRequestTarget('/shows', {q: ['a', 'b'], token: 'private'}), '/shows');
});

test('HTTP log levels distinguish client and server errors', () => {
    assert.equal(getHttpLogLevel(399), 'OK');
    assert.equal(getHttpLogLevel(400), 'WARN');
    assert.equal(getHttpLogLevel(499), 'WARN');
    assert.equal(getHttpLogLevel(500), 'ERROR');
});

test('an unfinished stream logs one warning on close', t => {
    const req = {method: 'GET', path: '/api/events', query: {}} as Request;
    const res = Object.assign(new EventEmitter(), {writableFinished: false});
    const next = t.mock.fn();
    const write = t.mock.method(process.stderr, 'write', () => true);

    logRequest(req, res as unknown as Response, next);
    assert.equal(next.mock.callCount(), 1);
    assert.equal(write.mock.callCount(), 0);
    res.emit('close');
    res.emit('close');
    assert.equal(write.mock.callCount(), 1);
    const line = stripVTControlCharacters(String(write.mock.calls[0].arguments[0]));
    assert.match(line, /WARN +\[HTTP\] GET \/api\/events \| connection closed \| \d+ ms\n$/);
});

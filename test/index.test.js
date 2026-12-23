/* eslint-disable node-test/no-async-describe */
import assert from 'node:assert';
import { describe, it } from 'node:test';
import fillBlockRange from '../index.js';
function formatFromToString(fromToValue) {
    return typeof fromToValue === 'number'
        ? String(fromToValue)
        : JSON.stringify(fromToValue);
}
const rangesToTest = [
    [1, 10],
    ['1', '10'],
    ['01', '10'],
    ['Z', 'A'],
    ['A1', 'J10'],
    ['A01', 'A10'],
    ['5A', '8C'],
    ['AA', 'ZZ'],
    ['a', '9']
];
const errorRangesToTest = [
    // Invalid types
    [['x'], 10],
    [1, {}],
    // Different types
    [1, '10'],
    ['1', 10],
    ['01', 10],
    // Different lengths
    ['Z', 'A1'],
    ['A1', 'J'],
    ['A01', 'A'],
    ['5A', '8'],
    ['AA', 'ZZ1']
];
await describe('@cityssm/fill-block-range', async () => {
    await describe('successful range tests', async () => {
        for (const [from, to] of rangesToTest) {
            // eslint-disable-next-line no-await-in-loop
            await it(`should fill a range from ${formatFromToString(from)} to ${formatFromToString(to)}`, () => {
                const result = fillBlockRange(from, to);
                assert.ok(result.length > 0);
                assert.strictEqual(result[0], from);
                assert.strictEqual(result.at(-1), to);
                for (const block of result) {
                    // eslint-disable-next-line node-test/no-conditional-assertion
                    assert.match(block.toString(), /^[0-9a-z]+$/i);
                }
            });
        }
    });
    await describe('error range tests', async () => {
        for (const [from, to] of errorRangesToTest) {
            // eslint-disable-next-line no-await-in-loop
            await it(`should throw an error for range from ${formatFromToString(from)} to ${formatFromToString(to)}`, () => {
                assert.throws(() => {
                    fillBlockRange(from, to);
                }, TypeError);
            });
        }
        await it('should throw a RangeError if the range exceeds the limit', () => {
            assert.throws(() => {
                fillBlockRange('1', '10', { limit: 5 });
            }, RangeError);
            assert.throws(() => {
                fillBlockRange(1, 10, { limit: 5 });
            }, RangeError);
            assert.throws(() => {
                fillBlockRange('A', 'Z', { limit: 5 });
            }, RangeError);
            assert.throws(() => {
                fillBlockRange('AA', 'ZZ', { limit: 50 });
            }, RangeError);
        });
    });
});

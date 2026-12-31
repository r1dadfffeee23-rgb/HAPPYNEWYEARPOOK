const test = require('node:test');
const assert = require('node:assert/strict');
const { getCountdown, pad } = require('../script.js');

const target = new Date(2028, 0, 1, 0, 0, 0, 0);

test('counts the final seconds before New Year 2028', () => {
  const now = new Date(2027, 11, 31, 23, 59, 58, 0);

  assert.deepEqual(getCountdown(now, target), {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 2,
    finished: false,
  });
});

test('breaks the remaining time into days, hours, minutes and seconds', () => {
  const now = new Date(2027, 11, 30, 22, 34, 56, 0);

  assert.deepEqual(getCountdown(now, target), {
    days: 1,
    hours: 1,
    minutes: 25,
    seconds: 4,
    finished: false,
  });
});

test('stops at zero after the target date', () => {
  const now = new Date(2028, 0, 2, 12, 0, 0, 0);

  assert.deepEqual(getCountdown(now, target), {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    finished: true,
  });
});

test('pads countdown values', () => {
  assert.equal(pad(7), '07');
  assert.equal(pad(7, 3), '007');
  assert.equal(pad(128, 3), '128');
});

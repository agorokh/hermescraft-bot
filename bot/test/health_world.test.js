// GET /health reports the world's own name, so the host's anchor script can
// tell a character parked in another world from one at home (#592). Runs the
// server's real healthPayload without starting Minecraft or a listener.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { currentWorldName } from '../lib/follow_on_join.js';

const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8');

function healthPayload({ bot, botReady }) {
  const start = server.indexOf('function healthPayload(');
  assert.notEqual(start, -1, 'server.js defines healthPayload');
  const source = server.slice(start, server.indexOf('\n// ═══', start));
  const config = { mc: { username: 'Steve', host: '127.0.0.1', port: 25565 } };
  return new Function('bot', 'botReady', 'config', 'currentWorldName', `return ${source}`)(
    bot, botReady, config, currentWorldName,
  )();
}

test('health names the world the character is in, not the dimension type', () => {
  // A scenario world's type is "overworld"; only the name tells it apart.
  const bot = { _hc_world: 'scenario_world', game: { dimension: 'overworld' } };
  const payload = healthPayload({ bot, botReady: true });
  assert.equal(payload.world, 'scenario_world');
  assert.equal(payload.connected, true);
  assert.equal(payload.ok, true);
  assert.equal(payload.username, 'Steve');
  assert.equal(payload.server, '127.0.0.1:25565');
});

test('health falls back to the dimension type until a world name has been seen', () => {
  const payload = healthPayload({ bot: { game: { dimension: 'minecraft:the_nether' } }, botReady: true });
  assert.equal(payload.world, 'the_nether');
});

test('health gives no world before the character is in the game', () => {
  for (const bot of [null, { _hc_world: 'overworld', game: { dimension: 'overworld' } }]) {
    const payload = healthPayload({ bot, botReady: false });
    assert.equal(payload.world, null);
    assert.equal(payload.connected, false);
  }
  // Ready but nothing known yet: null, never an empty string.
  assert.equal(healthPayload({ bot: { game: {} }, botReady: true }).world, null);
});

test('the /health route answers with healthPayload', () => {
  const start = server.indexOf("if (path === '/health' || path === '/')");
  assert.notEqual(start, -1);
  const branch = server.slice(start, server.indexOf("if (path === '/status')", start));
  assert.match(branch, /respond\(res, 200, healthPayload\(\)\)/);
});

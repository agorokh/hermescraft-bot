import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { refuseStudioChat } from '../lib/chat_studio.js';

test('studio announcements and bare thinking stay off public brain chat', () => {
  for (const message of [
    'Steve SW leg done at 187! Now building SE leg at 188,-60,-67!',
    "back to survival! tower's coming along - 13 iron blocks already",
    '13 iron blocks already',
    'The north-west leg is finished.', "I'm building the north-east leg by hand.",
    "i'll take the south-east leg then. got iron blocks ready",
    'Steve, build the south-east leg at 366,-60,-72! I’m gathering smooth stone.',
    'OK Steve, build the south-east leg.',
    'Reed, handle the north-west leg.',
    'Flint, do the NW leg.',
    'I’ll build the Eiffel Tower.',
    'i see iron and smooth stone already placed. rosie, where are you?',
    'tried placing blocks but got path errors. rosie, you might need to place the leg yourself',
    'blocks keep failing to place. rosie, you might need to build the leg yourself',
  ]) {
    assert.equal(refuseStudioChat(message, true)?.refused, true, message);
    assert.equal(refuseStudioChat(message, false), null, message);
  }
  for (const message of ['thinking', 'Thinking…', 'still thinking']) {
    assert.equal(refuseStudioChat(message, false)?.refused, true, message);
  }
});

test('the public guard checks the Studio session even after its game mode changes', () => {
  const server = fs.readFileSync(new URL('../server.js', import.meta.url), 'utf8');
  const body = server.slice(server.indexOf('function refusePublicChat('), server.indexOf('function sendPublicChat('));
  assert.match(body, /refuseStudioChat\(message, studioSessionOn\(\)\)/);
  assert.match(body, /if \(studioRefusal\) \{.*?return studioRefusal/s);
});

test('the studio guard keeps conversation, ideas, and material requests', () => {
  for (const message of [
    'Hey, good to see you!', 'What should we build next?', 'Can you bring me 13 iron blocks?',
    'I have 13 iron blocks in my inventory.', 'I like building the tower with you.',
    'Want to build the south-east leg together?',
    "I'll take a look at the tower.",
    "I'll do the gathering while you finish the legs.",
    'Steve, rebuild the tower.',
    'Steve, undo the platform.',
    'Steve, retake the south-west leg.',
    "I'll rebuild the tower.",
    "I'm undoing the platform.",
    'Thinking about building something together.',
  ]) assert.equal(refuseStudioChat(message, true), null, message);
});

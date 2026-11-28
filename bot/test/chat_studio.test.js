import test from 'node:test';
import assert from 'node:assert/strict';
import { refuseStudioChat } from '../lib/chat_studio.js';

test('studio announcements and bare thinking stay off public brain chat', () => {
  for (const message of [
    'SW leg done!', "Tower's coming along - 13 iron blocks", '13 iron blocks already',
    'The north-west leg is finished.', "I'm building the north-east leg by hand.",
  ]) {
    assert.equal(refuseStudioChat(message, true)?.refused, true, message);
    assert.equal(refuseStudioChat(message, false), null, message);
  }
  for (const message of ['thinking', 'Thinking…', 'still thinking']) {
    assert.equal(refuseStudioChat(message, false)?.refused, true, message);
  }
});

test('the studio guard keeps conversation, ideas, and material requests', () => {
  for (const message of [
    'Hey, good to see you!', 'What should we build next?', 'Can you bring me 13 iron blocks?',
    'I have 13 iron blocks in my inventory.', 'I like building the tower with you.',
    'Thinking about building something together.',
  ]) assert.equal(refuseStudioChat(message, true), null, message);
});

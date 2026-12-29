import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyTopic, TOPICS } from '../lib/topics.ts';

test('keeps a section feed\'s topic whatever the keywords say', () => {
  assert.equal(classifyTopic('Chip stocks slide as AI jitters rattle investors', '', 'Business'), 'Business');
  assert.equal(classifyTopic('Minister to address social care', 'The government plans…', 'Health'), 'Health');
});

test('classifies general-feed stories by keyword', () => {
  assert.equal(classifyTopic('Senate passes election bill', '', 'World'), 'Politics');
  assert.equal(classifyTopic('NBA finals: Celtics win', '', 'World'), 'Sports');
});

test('one keyword in the summary alone is not enough', () => {
  assert.equal(classifyTopic('Floods hit the north', 'Officials shared data on the damage.', 'World'), 'World');
  assert.equal(classifyTopic('Floods hit the north', 'The hospital says a doctor fears disease.', 'World'), 'Health');
});

test('the topic with the most keyword points wins, not the first one listed', () => {
  // One Technology word ("app") against two Sports words in the title.
  assert.equal(classifyTopic('Team app launched as league player numbers grow', '', 'World'), 'Sports');
});

test('does not match parts of words', () => {
  assert.equal(classifyTopic('Police grappling with gangs', 'A surge in crime across the region.', 'World'), 'World');
});

test('Philippine general news is classified by keyword, and otherwise stays Philippines', () => {
  assert.equal(classifyTopic('Comelec sets date for senator filing', '', 'Philippines'), 'Politics');
  assert.equal(classifyTopic('Gilas Pilipinas beats Japan', '', 'Philippines'), 'Sports');
  assert.equal(classifyTopic('Fire razes houses in Tondo', 'Residents were evacuated overnight.', 'Philippines'), 'Philippines');
  assert.ok(TOPICS.includes('Philippines') && TOPICS.includes('World'));
});

test('words with a common second meaning do not decide the topic', () => {
  assert.equal(classifyTopic('Rescue team reaches stranded villagers', '', 'World'), 'World');
  assert.equal(classifyTopic('Navy exercise in the South China Sea', '', 'World'), 'World');
  assert.equal(classifyTopic('Coach crash on the M1 injures 12', '', 'World'), 'World');
});

test('plural keywords count', () => {
  assert.equal(classifyTopic('Players walk out over unpaid wages', '', 'World'), 'Sports');
});

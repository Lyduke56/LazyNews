import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyTopic } from '../lib/topics.ts';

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

import assert from 'node:assert/strict';
import { applyVoicePunctuation, buildWordDocHtml, computeTextStats, formatElapsed } from './transcript.ts';

assert.equal(applyVoicePunctuation('Merhaba arkadaşlar virgül toplantı başladı nokta'), 'Merhaba arkadaşlar, toplantı başladı.');
assert.equal(applyVoicePunctuation('Hazır mıyız soru işareti'), 'Hazır mıyız?');
assert.equal(formatElapsed(75), '01:15');
const st = computeTextStats('Bir iki üç dört beş');
assert.equal(st.words, 5);
assert.equal(st.readMin, 1);
const doc = buildWordDocHtml('Toplantı Özeti', 'Satır 1\nSatır 2');
assert.ok(doc.includes('Toplantı Özeti') && doc.includes('Satır 2'));

console.log('ALL dervis-dikte UNIT TESTS PASSED (5/5)');

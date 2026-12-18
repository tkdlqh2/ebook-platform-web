import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyPdf } from '../../lib/pdfstructure.ts';
import { toChapters } from '../../lib/pdfchapters.ts';
import { PkgBuild } from '../../lib/engine/pkgbuild.js';

const block = (seq: number, type: string, text: string) => ({ seq, page: 4, type, text, infer_rule: null, infer_confidence: null, confirmed_at: null, meta: null });

test('PDF structure classification → chapters → printable package preserves manuscript text', () => {
  const original = [block(1, 'heading', '1장. 시험 장'), block(2, 'para', '숫자 5 mg과 원문을 보존한다.'), block(3, 'label', '본문 각주를 보존한다.')];
  const before = JSON.stringify(original);
  const patches = classifyPdf(original);
  const rows = original.map(b => ({ ...b, ...(patches.find(p => p.seq === b.seq) || {}) }));
  const chapters = toChapters([{ filename: 'synthetic.pdf', blocks: rows }]);
  const pkg = PkgBuild.build({ template: { imprint: '', layout: {}, sizes: {}, page_css: '', css: '', font_link: '' }, book: { title: '시험 책' }, lang: 'ko', chapters, figures: [], videos: [], qrBase: '' } as never);
  assert.equal(pkg.chapters.length, 1);
  const html = pkg.chapters.flatMap((c: { blocks: { html: string }[] }) => c.blocks.map(b => b.html)).join('');
  assert.match(html, /숫자 5 mg과 원문을 보존한다/);
  assert.match(html, /본문 각주를 보존한다/);
  assert.match(pkg.chapters[0].header, /시험 장/);
  assert.equal(JSON.stringify(original), before);
});

test('human-confirmed blocks remain unchanged through reclassification and package generation', () => {
  const original = [{ ...block(1, 'para', '1장처럼 보이지만 본문이다.'), confirmed_at: '2026-12-18T00:00:00Z' }];
  const patches = classifyPdf(original);
  assert.deepEqual(patches, []);
  const chapters = toChapters([{ filename: 'synthetic.pdf', blocks: original }]);
  assert.equal(chapters[0].blocks[0].type, 'para');
  assert.equal(chapters[0].blocks[0].text, original[0].text);
});

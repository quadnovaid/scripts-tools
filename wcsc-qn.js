/* Word Count & SEO Checker — offline, no dependencies */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const DOC_KEY = 'wcseo:doc', PREF_KEY = 'wcseo:prefs';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- i18n ---------------- */
const I18N = {
  id: {
    t_theme: 'Ganti tema', words: 'kata', chars: 'karakter', kwDensity: 'density keyword', seoScore: 'skor SEO',
    block_p: 'Paragraf', block_h1: 'Heading 1', block_h2: 'Heading 2', block_h3: 'Heading 3', block_h4: 'Heading 4', block_quote: 'Kutipan',
    t_bold: 'Tebal (Ctrl+B)', t_italic: 'Miring (Ctrl+I)', t_left: 'Rata kiri', t_center: 'Rata tengah', t_right: 'Rata kanan', t_ul: 'Daftar poin', t_ol: 'Daftar nomor', t_link: 'Sisipkan link (Ctrl+K)', t_unlink: 'Hapus link',
    t_image: 'Sisipkan gambar', case: 'Aa', case_sentence: 'Kalimat biasa', case_title: 'Title Case', case_upper: 'HURUF BESAR', case_lower: 'huruf kecil',
    t_find: 'Cari & ganti (Ctrl+H)', t_clean: 'Hapus format teks', t_hl: 'Sorot keyword di teks', t_undo: 'Urungkan (Ctrl+Z)', t_redo: 'Ulangi (Ctrl+Y)',
    drop: 'Lepas file di sini (.docx, .txt, .md, .html, gambar)',
    f_open: 'Buka file', f_html: 'Unduh .html', f_txt: 'Unduh .txt', f_copy: 'Salin HTML', f_sample: 'Contoh artikel', f_clear: 'Kosongkan',
    plainPaste: 'Tempel sebagai teks biasa', saved: 'Tersimpan otomatis di browser', saveFail: 'Gagal simpan otomatis (konten terlalu besar?)',
    tab_post: 'Data Post', tab_seo: 'SEO Check', tab_density: 'Density', tab_stats: 'Statistik',
    l_focus: 'Focus keyword', ph_focus: 'mis. cara menanam cabai', l_extra: 'Keyword tambahan', ph_extra: 'pisahkan dengan koma',
    l_title: 'Judul SEO', ph_title: 'Judul yang muncul di Google', l_slug: 'Permalink (slug)', ph_slug: 'judul-artikel-kamu', b_slug: 'Dari judul',
    l_meta: 'Meta deskripsi', ph_meta: 'Ringkasan 120–160 karakter yang memuat keyword', l_domain: 'Domain situs', ph_domain: 'mis. blogkamu.com',
    h_domain: 'Dipakai untuk membedakan link internal & eksternal.', preview: 'Preview di Google',
    kwMap: 'Posisi keyword', checklist: 'Checklist SEO',
    d_n1: '1 kata', d_n2: '2 kata', d_n3: '3 kata', d_stop: 'Abaikan kata umum', d_info: 'Persentase = jumlah muncul ÷ total kata. Klik baris untuk menjadikannya focus keyword.',
    links: 'Link', images: 'Gambar',
    m_link: 'Sisipkan link', m_linkEdit: 'Ubah link', m_url: 'URL', m_text: 'Teks link (opsional)', m_newtab: 'Buka di tab baru',
    cancel: 'Batal', insert: 'Sisipkan', save: 'Simpan', close: 'Tutup',
    m_image: 'Sisipkan gambar', m_imageEdit: 'Ubah gambar', m_src: 'URL / nama file gambar', m_alt: 'Teks alt',
    m_find: 'Cari & ganti', m_findTxt: 'Cari', m_replTxt: 'Ganti dengan', m_case: 'Cocokkan huruf besar/kecil', m_whole: 'Kata utuh saja', replaceAll: 'Ganti semua',
    editorPh: 'Mulai menulis, tempel (paste) artikel, atau seret file ke sini…\n\nGunakan menu "Paragraf" di toolbar untuk membuat Heading (H1–H4).',
    wordsN: '{n} kata', copied: 'HTML disalin', copyFail: 'Gagal menyalin', loaded: '"{f}" dimuat. Tekan Undo untuk membatalkan.', loadFail: 'Gagal membaca file: {e}',
    unsupported: 'Format file tidak didukung', noHighlight: 'Browser ini belum mendukung sorot keyword', cleared: 'Dikosongkan. Tekan Undo untuk mengembalikan.',
    sampleLoaded: 'Contoh dimuat. Tekan Undo untuk kembali.', replaced: '{n} diganti', found: '{n} ditemukan', setKw: 'Focus keyword: "{k}"', docxImg: ' (gambar di .docx tidak ikut diimpor)',
    s_good: 'Bagus', s_ok: 'Cukup', s_bad: 'Kurang',
    g_bad: 'Perlu diperbaiki', g_ok: 'Bisa ditingkatkan', g_good: 'Sudah bagus',
    needKw: 'Isi <b>focus keyword</b> di tab Data Post supaya pengecekan keyword berjalan.',
    r_title: 'Judul SEO', r_meta: 'Meta deskripsi', r_slug: 'Permalink', r_intro: 'Paragraf pertama', r_heads: 'Subheading', r_body: 'Isi artikel', r_density: 'Density', r_alt: 'Alt gambar',
    col_focus: 'Utama', headsTitle: 'Keyword di setiap heading', noHeads: 'Belum ada heading di artikel.',
    noText: 'Belum ada teks.', kwCard: 'Focus keyword "{k}"', kwCardSub: '{c}× dari {w} kata',
    st_words: 'Kata', st_unique: 'Kata unik', st_chars: 'Karakter', st_charsNo: 'Karakter tanpa spasi', st_sent: 'Kalimat', st_para: 'Paragraf', st_heads: 'Heading',
    st_avgSent: 'Rata-rata kata/kalimat', st_longSent: 'Kalimat terpanjang (kata)', st_avgWord: 'Rata-rata panjang kata', st_read: 'Waktu baca', st_speak: 'Waktu bicara',
    sec: 'dtk', min: 'mnt',
    internal: 'Internal', external: 'Eksternal', other: 'Lainnya', noLinks: 'Belum ada link.', noImages: 'Belum ada gambar.', noAlt: 'alt kosong', hasAlt: 'alt',
    linkSum: '{i} internal · {e} eksternal', imgSum: '{n} gambar · {m} tanpa alt', emptyAnchor: '(tanpa teks)',
    titleFallback: 'Judul artikel kamu akan tampil di sini', descFallback: 'Meta deskripsi akan tampil di sini. Tulis ringkasan menarik 120–160 karakter yang memuat keyword.',
    c_kw_none: 'Focus keyword belum diisi.', c_kw_set: 'Focus keyword: "{k}".',
    c_title_empty: 'Judul SEO belum diisi.', c_title_short: 'Judul {n} karakter — terlalu pendek (ideal 30–60).', c_title_long: 'Judul {n} karakter — terlalu panjang, bisa terpotong di Google (ideal 30–60).', c_title_good: 'Panjang judul {n} karakter — pas (30–60).',
    c_kwtitle_start: 'Keyword ada di awal judul.', c_kwtitle_mid: 'Keyword ada di judul, tapi tidak di awal. Coba taruh lebih ke depan.', c_kwtitle_part: 'Kata-kata keyword ada di judul, tapi tidak berurutan.', c_kwtitle_no: 'Keyword tidak ada di judul SEO.',
    c_meta_empty: 'Meta deskripsi belum diisi.', c_meta_short: 'Meta deskripsi {n} karakter — terlalu pendek (ideal 120–160).', c_meta_long: 'Meta deskripsi {n} karakter — terlalu panjang, akan terpotong (ideal 120–160).', c_meta_good: 'Panjang meta deskripsi {n} karakter — pas.',
    c_kwmeta_yes: 'Keyword ada di meta deskripsi.', c_kwmeta_no: 'Keyword tidak ada di meta deskripsi.',
    c_slug_empty: 'Permalink belum diisi.', c_kwslug_yes: 'Keyword ada di permalink.', c_kwslug_no: 'Keyword tidak ada di permalink.',
    c_slug_good: 'Format permalink rapi (huruf kecil, tanda hubung, pendek).', c_slug_bad: 'Permalink mengandung huruf besar, spasi, atau karakter khusus. Gunakan huruf kecil, angka, dan tanda hubung.', c_slug_long: 'Permalink cukup panjang ({n} karakter / {w} kata). Usahakan singkat.',
    c_intro_yes: 'Keyword muncul di paragraf pertama.', c_intro_no: 'Keyword belum ada di paragraf pertama.',
    c_h1_none: 'Tidak ada H1 di isi — wajar, judul post biasanya otomatis jadi H1.', c_h1_one: 'Ada 1 H1 di isi artikel.', c_h1_many: 'Ada {n} H1. Gunakan hanya satu H1 per halaman.',
    c_subs_yes: 'Ada {n} subheading (H2–H4).', c_subs_no: 'Belum ada subheading. Pecah artikel dengan H2/H3 agar mudah dipindai.',
    c_kwheads_yes: 'Keyword ada di {x} dari {y} subheading.', c_kwheads_all: 'Keyword ada di semua {y} subheading — bisa terkesan berlebihan. Variasikan dengan sinonim/keyword tambahan.',
    c_kwheads_part: 'Kata-kata keyword hanya muncul tidak berurutan di {x} subheading.', c_kwheads_no: 'Keyword belum ada di subheading mana pun.',
    c_len_good: '{n} kata — panjang konten bagus.', c_len_ok: '{n} kata — cukup, tapi 600+ kata biasanya lebih kuat.', c_len_bad: '{n} kata — terlalu pendek (minimal 300).',
    c_den_zero: 'Keyword belum muncul di isi artikel.', c_den_low: 'Density keyword {d}% ({c}×) — agak rendah (ideal 0,5–2,5%).', c_den_good: 'Density keyword {d}% ({c}×) — pas.',
    c_den_high: 'Density keyword {d}% ({c}×) — agak tinggi.', c_den_over: 'Density keyword {d}% ({c}×) — terlalu tinggi, terindikasi keyword stuffing.',
    c_spread_good: 'Keyword tersebar di awal, tengah, dan akhir artikel.', c_spread_ok: 'Keyword hanya terkumpul di sebagian artikel. Sebarkan lebih merata.',
    c_extra_yes: 'Keyword tambahan "{k}" muncul {c}×.', c_extra_no: 'Keyword tambahan "{k}" belum muncul di isi.',
    c_img_none: 'Belum ada gambar. Gambar membantu pembaca dan SEO gambar.', c_img_yes: 'Ada {n} gambar.',
    c_alt_all: 'Semua gambar punya teks alt.', c_alt_missing: '{n} gambar belum punya teks alt.', c_kwalt_yes: 'Keyword ada di alt {x} gambar.', c_kwalt_no: 'Keyword belum ada di alt gambar mana pun.',
    c_int_yes: '{n} link internal.', c_int_no: 'Belum ada link internal. Tautkan ke artikel lain di situsmu.', c_int_dom: ' (Isi domain situs agar link internal ber-URL lengkap ikut terdeteksi.)',
    c_ext_yes: '{n} link eksternal.', c_ext_no: 'Belum ada link eksternal ke sumber terpercaya.', c_anchor_empty: '{n} link tanpa teks anchor.'
  },
  en: {
    t_theme: 'Toggle theme', words: 'words', chars: 'characters', kwDensity: 'keyword density', seoScore: 'SEO score',
    block_p: 'Paragraph', block_h1: 'Heading 1', block_h2: 'Heading 2', block_h3: 'Heading 3', block_h4: 'Heading 4', block_quote: 'Quote',
    t_bold: 'Bold (Ctrl+B)', t_italic: 'Italic (Ctrl+I)', t_left: 'Align left', t_center: 'Align center', t_right: 'Align right', t_ul: 'Bulleted list', t_ol: 'Numbered list', t_link: 'Insert link (Ctrl+K)', t_unlink: 'Remove link',
    t_image: 'Insert image', case: 'Aa', case_sentence: 'Sentence case', case_title: 'Title Case', case_upper: 'UPPERCASE', case_lower: 'lowercase',
    t_find: 'Find & replace (Ctrl+H)', t_clean: 'Clear formatting', t_hl: 'Highlight keywords in text', t_undo: 'Undo (Ctrl+Z)', t_redo: 'Redo (Ctrl+Y)',
    drop: 'Drop file here (.docx, .txt, .md, .html, images)',
    f_open: 'Open file', f_html: 'Download .html', f_txt: 'Download .txt', f_copy: 'Copy HTML', f_sample: 'Sample article', f_clear: 'Clear',
    plainPaste: 'Paste as plain text', saved: 'Auto-saved in this browser', saveFail: 'Auto-save failed (content too large?)',
    tab_post: 'Post Data', tab_seo: 'SEO Check', tab_density: 'Density', tab_stats: 'Statistics',
    l_focus: 'Focus keyword', ph_focus: 'e.g. how to grow chili', l_extra: 'Extra keywords', ph_extra: 'comma separated',
    l_title: 'SEO title', ph_title: 'Title shown on Google', l_slug: 'Permalink (slug)', ph_slug: 'your-article-title', b_slug: 'From title',
    l_meta: 'Meta description', ph_meta: '120–160 character summary that includes the keyword', l_domain: 'Site domain', ph_domain: 'e.g. yourblog.com',
    h_domain: 'Used to tell internal and external links apart.', preview: 'Google preview',
    kwMap: 'Keyword placement', checklist: 'SEO checklist',
    d_n1: '1 word', d_n2: '2 words', d_n3: '3 words', d_stop: 'Ignore common words', d_info: 'Percentage = occurrences ÷ total words. Click a row to make it the focus keyword.',
    links: 'Links', images: 'Images',
    m_link: 'Insert link', m_linkEdit: 'Edit link', m_url: 'URL', m_text: 'Link text (optional)', m_newtab: 'Open in new tab',
    cancel: 'Cancel', insert: 'Insert', save: 'Save', close: 'Close',
    m_image: 'Insert image', m_imageEdit: 'Edit image', m_src: 'Image URL / file name', m_alt: 'Alt text',
    m_find: 'Find & replace', m_findTxt: 'Find', m_replTxt: 'Replace with', m_case: 'Match case', m_whole: 'Whole words only', replaceAll: 'Replace all',
    editorPh: 'Start writing, paste an article, or drop a file here…\n\nUse the "Paragraph" menu in the toolbar to make headings (H1–H4).',
    wordsN: '{n} words', copied: 'HTML copied', copyFail: 'Copy failed', loaded: '"{f}" loaded. Press Undo to revert.', loadFail: 'Could not read file: {e}',
    unsupported: 'Unsupported file type', noHighlight: 'This browser does not support keyword highlighting', cleared: 'Cleared. Press Undo to restore.',
    sampleLoaded: 'Sample loaded. Press Undo to go back.', replaced: '{n} replaced', found: '{n} found', setKw: 'Focus keyword: "{k}"', docxImg: ' (images in .docx are not imported)',
    s_good: 'Good', s_ok: 'Fair', s_bad: 'Poor',
    g_bad: 'Needs fixing', g_ok: 'Could be better', g_good: 'Looking good',
    needKw: 'Fill in the <b>focus keyword</b> in the Post Data tab to run keyword checks.',
    r_title: 'SEO title', r_meta: 'Meta description', r_slug: 'Permalink', r_intro: 'First paragraph', r_heads: 'Subheadings', r_body: 'Article body', r_density: 'Density', r_alt: 'Image alt',
    col_focus: 'Focus', headsTitle: 'Keyword in each heading', noHeads: 'No headings in the article yet.',
    noText: 'No text yet.', kwCard: 'Focus keyword "{k}"', kwCardSub: '{c}× in {w} words',
    st_words: 'Words', st_unique: 'Unique words', st_chars: 'Characters', st_charsNo: 'Characters (no spaces)', st_sent: 'Sentences', st_para: 'Paragraphs', st_heads: 'Headings',
    st_avgSent: 'Avg. words/sentence', st_longSent: 'Longest sentence (words)', st_avgWord: 'Avg. word length', st_read: 'Reading time', st_speak: 'Speaking time',
    sec: 'sec', min: 'min',
    internal: 'Internal', external: 'External', other: 'Other', noLinks: 'No links yet.', noImages: 'No images yet.', noAlt: 'no alt', hasAlt: 'alt',
    linkSum: '{i} internal · {e} external', imgSum: '{n} images · {m} without alt', emptyAnchor: '(no text)',
    titleFallback: 'Your article title will appear here', descFallback: 'Your meta description will appear here. Write an engaging 120–160 character summary that includes the keyword.',
    c_kw_none: 'No focus keyword set.', c_kw_set: 'Focus keyword: "{k}".',
    c_title_empty: 'SEO title is empty.', c_title_short: 'Title is {n} characters — too short (ideal 30–60).', c_title_long: 'Title is {n} characters — too long, may be cut off on Google (ideal 30–60).', c_title_good: 'Title length {n} characters — good (30–60).',
    c_kwtitle_start: 'Keyword appears at the start of the title.', c_kwtitle_mid: 'Keyword is in the title but not at the start. Try moving it forward.', c_kwtitle_part: 'Keyword words are in the title, but not in order.', c_kwtitle_no: 'Keyword is not in the SEO title.',
    c_meta_empty: 'Meta description is empty.', c_meta_short: 'Meta description is {n} characters — too short (ideal 120–160).', c_meta_long: 'Meta description is {n} characters — too long, will be cut off (ideal 120–160).', c_meta_good: 'Meta description length {n} characters — good.',
    c_kwmeta_yes: 'Keyword is in the meta description.', c_kwmeta_no: 'Keyword is not in the meta description.',
    c_slug_empty: 'Permalink is empty.', c_kwslug_yes: 'Keyword is in the permalink.', c_kwslug_no: 'Keyword is not in the permalink.',
    c_slug_good: 'Permalink format is clean (lowercase, hyphens, short).', c_slug_bad: 'Permalink has uppercase letters, spaces or special characters. Use lowercase letters, numbers and hyphens.', c_slug_long: 'Permalink is fairly long ({n} characters / {w} words). Keep it short.',
    c_intro_yes: 'Keyword appears in the first paragraph.', c_intro_no: 'Keyword is not in the first paragraph.',
    c_h1_none: 'No H1 in the body — fine, the post title usually becomes the H1.', c_h1_one: 'There is 1 H1 in the article.', c_h1_many: 'There are {n} H1s. Use only one H1 per page.',
    c_subs_yes: '{n} subheadings (H2–H4).', c_subs_no: 'No subheadings yet. Break the article up with H2/H3.',
    c_kwheads_yes: 'Keyword is in {x} of {y} subheadings.', c_kwheads_all: 'Keyword is in all {y} subheadings — may look overdone. Vary with synonyms/extra keywords.',
    c_kwheads_part: 'Keyword words only appear out of order in {x} subheadings.', c_kwheads_no: 'Keyword is not in any subheading.',
    c_len_good: '{n} words — good content length.', c_len_ok: '{n} words — OK, but 600+ words is usually stronger.', c_len_bad: '{n} words — too short (minimum 300).',
    c_den_zero: 'Keyword does not appear in the article body.', c_den_low: 'Keyword density {d}% ({c}×) — a bit low (ideal 0.5–2.5%).', c_den_good: 'Keyword density {d}% ({c}×) — good.',
    c_den_high: 'Keyword density {d}% ({c}×) — a bit high.', c_den_over: 'Keyword density {d}% ({c}×) — too high, looks like keyword stuffing.',
    c_spread_good: 'Keyword is spread across the beginning, middle and end.', c_spread_ok: 'Keyword is bunched in one part of the article. Spread it out.',
    c_extra_yes: 'Extra keyword "{k}" appears {c}×.', c_extra_no: 'Extra keyword "{k}" does not appear in the body.',
    c_img_none: 'No images yet. Images help readers and image SEO.', c_img_yes: '{n} images.',
    c_alt_all: 'All images have alt text.', c_alt_missing: '{n} images have no alt text.', c_kwalt_yes: 'Keyword is in the alt of {x} images.', c_kwalt_no: 'Keyword is not in any image alt.',
    c_int_yes: '{n} internal links.', c_int_no: 'No internal links. Link to other articles on your site.', c_int_dom: ' (Fill in the site domain so full-URL internal links are detected.)',
    c_ext_yes: '{n} external links.', c_ext_no: 'No external links to trusted sources.', c_anchor_empty: '{n} links have no anchor text.'
  }
};

const prefs = Object.assign({ lang: 'id', theme: null, tab: 'post', plain: false, stop: true, n: 1, hl: false }, store.get(PREF_KEY, {}));
const savePrefs = () => store.set(PREF_KEY, prefs);
function t(key, vars) {
  let s = (I18N[prefs.lang] && I18N[prefs.lang][key]) ?? I18N.id[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? esc(vars[k]) : m);
  return s;
}
const nf = (x, d = 1) => new Intl.NumberFormat(prefs.lang === 'id' ? 'id-ID' : 'en-US', { maximumFractionDigits: d }).format(x);

/* ---------------- elements ---------------- */
const editor = $('#editor'), wrap = $('#editorWrap');
const F = { focus: $('#fFocus'), extra: $('#fExtra'), title: $('#fTitle'), slug: $('#fSlug'), meta: $('#fMeta'), domain: $('#fDomain') };

/* ---------------- text helpers ---------------- */
const WORD_RE = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
const toks = s => (String(s).toLowerCase().replace(/’/g, "'").match(WORD_RE)) || [];
const STOP = new Set(('yang dan di ke dari untuk dengan pada ini itu atau juga dalam akan tidak ada adalah sebagai oleh karena bisa dapat saja sudah telah lebih para agar jika kalau maka namun tetapi tapi hanya saat secara bahwa serta seperti setelah sebelum sangat masih harus kita kami kamu anda saya aku dia mereka ia nya pun lagi belum yaitu yakni tersebut hal bagi hingga sampai antara tentang sehingga apa bagaimana mengapa kenapa kapan mana siapa sebuah suatu se setiap semua banyak lain punya bukan jadi cukup mau ya dll lah kah pula begitu sini situ sana pula juga per pun ataupun maupun karna buat sih kok deh dong nah kan ' +
  'the a an and or of to in on for with is are was were be been it its this that these those as at by from you your we our i not but can will has have had if so do does did than then there their they he she his her them which what who how when where why all any more most also just into about over such only very').split(/\s+/));
function slugify(s) {
  return String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-');
}
function phraseCount(tk, kt) {
  if (!kt.length) return 0; let c = 0;
  outer: for (let i = 0; i <= tk.length - kt.length; i++) { for (let j = 0; j < kt.length; j++) if (tk[i + j] !== kt[j]) continue outer; c++; i += kt.length - 1; }
  return c;
}
function phrasePos(tk, kt) {
  if (!kt.length) return -1;
  outer: for (let i = 0; i <= tk.length - kt.length; i++) { for (let j = 0; j < kt.length; j++) if (tk[i + j] !== kt[j]) continue outer; return i; }
  return -1;
}
function phrasePositions(tk, kt) {
  const out = []; if (!kt.length) return out;
  outer: for (let i = 0; i <= tk.length - kt.length; i++) { for (let j = 0; j < kt.length; j++) if (tk[i + j] !== kt[j]) continue outer; out.push(i); i += kt.length - 1; }
  return out;
}
const hasAllWords = (tk, kt) => kt.length > 0 && kt.every(w => tk.includes(w));
const kwRegexSource = kw => {
  const parts = toks(kw).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]"));
  return parts.length ? '(?<![\\p{L}\\p{N}])' + parts.join('[\\s\\u00A0\\-]+') + '(?![\\p{L}\\p{N}])' : null;
};
function normDomain(d) { return String(d || '').trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, ''); }

/* ---------------- blocks from editor ---------------- */
const BLOCK_TAGS = /^(P|H[1-6]|LI|BLOCKQUOTE|PRE)$/;
const CONTAINER_TAGS = /^(UL|OL|DIV|SECTION|ARTICLE)$/;
function collectBlocks(root) {
  const out = [];
  const rec = node => {
    let run = '';
    const flush = () => { if (run.trim()) out.push({ tag: 'p', text: run }); run = ''; };
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { run += n.data; continue; }
      if (n.nodeType !== 1) continue;
      const tg = n.tagName;
      if (tg === 'BR') { flush(); continue; }
      if (BLOCK_TAGS.test(tg)) {
        flush();
        if (tg === 'LI' && n.querySelector('ul,ol')) {
          const c = n.cloneNode(true); c.querySelectorAll('ul,ol').forEach(x => x.remove());
          if (c.textContent.trim()) out.push({ tag: 'li', text: c.textContent });
          n.querySelectorAll(':scope > ul, :scope > ol').forEach(rec);
        } else if (tg === 'BLOCKQUOTE' && n.querySelector('p,h1,h2,h3,h4,ul,ol')) rec(n);
        else { const tx = n.innerText; if (tx.trim()) out.push({ tag: tg.toLowerCase(), text: tx }); }
      } else if (CONTAINER_TAGS.test(tg)) { flush(); rec(n); }
      else run += n.innerText != null ? n.innerText : n.textContent;
    }
    flush();
  };
  rec(root);
  return out;
}
const isHeading = tg => /^h[1-6]$/.test(tg);

/* ---------------- analysis ---------------- */
function parseKeywords() {
  const mk = s => { const text = s.trim().replace(/\s+/g, ' '); const tk = toks(text); return tk.length ? { text, toks: tk, slug: slugify(text).split('-').filter(Boolean) } : null; };
  const focus = mk(F.focus.value);
  const seen = new Set(focus ? [focus.toks.join(' ')] : []);
  const extras = F.extra.value.split(/[,;\n]/).map(mk).filter(k => k && !seen.has(k.toks.join(' ')) && seen.add(k.toks.join(' ')));
  return { focus, extras };
}
function classifyLink(href, dom) {
  let h = (href || '').trim();
  if (!h || /^(mailto|tel|sms|javascript):/i.test(h) || h.startsWith('#')) return 'other';
  if (h.startsWith('//')) h = 'https:' + h;
  if (/^[a-z][a-z0-9+.-]*:/i.test(h)) {
    try {
      const u = new URL(h); if (!/^https?:$/.test(u.protocol)) return 'other';
      const host = u.hostname.replace(/^www\./, '');
      return dom && (host === dom || host.endsWith('.' + dom)) ? 'internal' : 'external';
    } catch (e) { return 'other'; }
  }
  return 'internal';
}

function analyze() {
  const blocks = collectBlocks(editor);
  const allText = blocks.map(b => b.text).join('\n');
  const tokens = toks(allText);
  const words = tokens.length;
  const sentLens = [];
  blocks.forEach(b => b.text.split(/(?<=[.!?…])\s+|\n+/).forEach(s => { const n = toks(s).length; if (n) sentLens.push(n); }));
  const headings = blocks.filter(b => isHeading(b.tag)).map(b => ({ tag: b.tag, text: b.text.trim(), toks: toks(b.text) }));
  const paras = blocks.filter(b => !isHeading(b.tag));
  const dom = normDomain(F.domain.value);
  const links = $$('a[href]', editor).map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim(), type: classifyLink(a.getAttribute('href'), dom), el: a }));
  const images = $$('img', editor).map(img => ({ src: img.getAttribute('src') || '', alt: (img.getAttribute('alt') || '').trim(), el: img }));
  const kws = parseKeywords();
  return {
    blocks, tokens, words, headings, paras, links, images, kws, dom,
    unique: new Set(tokens).size,
    chars: allText.replace(/\n/g, '').length,
    charsNo: allText.replace(/\s/g, '').length,
    sentences: sentLens.length,
    longest: sentLens.length ? Math.max(...sentLens) : 0,
    avgSent: sentLens.length ? words / sentLens.length : 0,
    avgWord: words ? tokens.reduce((a, w) => a + w.length, 0) / words : 0,
    title: F.title.value.trim(), meta: F.meta.value.trim(), slug: F.slug.value.trim(),
    introToks: paras.length ? toks(paras[0].text) : []
  };
}

function kwStats(A, kw) {
  const titleTk = toks(A.title), metaTk = toks(A.meta), slugTk = A.slug.toLowerCase().split(/[-_/]+/).filter(Boolean);
  const subs = A.headings;
  const headHits = subs.map(h => phraseCount(h.toks, kw.toks) > 0 ? 2 : hasAllWords(h.toks, kw.toks) ? 1 : 0);
  const count = phraseCount(A.tokens, kw.toks);
  return {
    titlePos: phrasePos(titleTk, kw.toks), titlePart: hasAllWords(titleTk, kw.toks),
    inMeta: phraseCount(metaTk, kw.toks) > 0,
    inSlug: phrasePos(slugTk, kw.slug) >= 0,
    inIntro: phraseCount(A.introToks, kw.toks) > 0,
    headHits, count,
    density: A.words ? count / A.words * 100 : 0,
    altHits: A.images.filter(i => phraseCount(toks(i.alt), kw.toks) > 0).length,
    positions: phrasePositions(A.tokens, kw.toks)
  };
}

function runChecks(A) {
  const C = [];
  const add = (st, w, msg) => C.push({ st, w, msg });
  const kw = A.kws.focus, K = kw ? kwStats(A, kw) : null;
  const tl = [...A.title].length, ml = [...A.meta].length;

  if (!kw) add('bad', 3, t('c_kw_none'));

  // title
  if (!tl) add('bad', 2, t('c_title_empty'));
  else if (tl < 30) add(tl < 20 ? 'bad' : 'ok', 2, t('c_title_short', { n: tl }));
  else if (tl > 60) add(tl > 70 ? 'bad' : 'ok', 2, t('c_title_long', { n: tl }));
  else add('good', 2, t('c_title_good', { n: tl }));
  if (kw && tl) {
    if (K.titlePos >= 0 && K.titlePos <= 2) add('good', 3, t('c_kwtitle_start'));
    else if (K.titlePos > 2) add('ok', 3, t('c_kwtitle_mid'));
    else if (K.titlePart) add('ok', 3, t('c_kwtitle_part'));
    else add('bad', 3, t('c_kwtitle_no'));
  }

  // meta
  if (!ml) add('bad', 2, t('c_meta_empty'));
  else if (ml < 120) add(ml < 70 ? 'bad' : 'ok', 2, t('c_meta_short', { n: ml }));
  else if (ml > 160) add(ml > 180 ? 'bad' : 'ok', 2, t('c_meta_long', { n: ml }));
  else add('good', 2, t('c_meta_good', { n: ml }));
  if (kw && ml) add(K.inMeta ? 'good' : 'bad', 2, t(K.inMeta ? 'c_kwmeta_yes' : 'c_kwmeta_no'));

  // slug
  if (!A.slug) add('bad', 2, t('c_slug_empty'));
  else {
    if (kw) add(K.inSlug ? 'good' : 'bad', 2, t(K.inSlug ? 'c_kwslug_yes' : 'c_kwslug_no'));
    const s = A.slug.replace(/^\/+|\/+$/g, '');
    const sw = s.split(/[-/]+/).filter(Boolean).length;
    if (/[^a-z0-9\-/]/.test(s) || /--/.test(s)) add('bad', 1, t('c_slug_bad'));
    else if (s.length > 75 || sw > 8) add('ok', 1, t('c_slug_long', { n: s.length, w: sw }));
    else add('good', 1, t('c_slug_good'));
  }

  // content length
  if (A.words >= 600) add('good', 3, t('c_len_good', { n: nf(A.words, 0) }));
  else if (A.words >= 300) add('ok', 3, t('c_len_ok', { n: nf(A.words, 0) }));
  else add('bad', 3, t('c_len_bad', { n: nf(A.words, 0) }));

  if (kw && A.words) {
    if (A.paras.length) add(K.inIntro ? 'good' : 'bad', 2, t(K.inIntro ? 'c_intro_yes' : 'c_intro_no'));
    const d = K.density, v = { d: nf(d, 2), c: K.count };
    if (!K.count) add('bad', 3, t('c_den_zero'));
    else if (d < 0.5) add('ok', 3, t('c_den_low', v));
    else if (d <= 2.5) add('good', 3, t('c_den_good', v));
    else if (d <= 3.5) add('ok', 3, t('c_den_high', v));
    else add('bad', 3, t('c_den_over', v));
    if (K.count >= 3 && A.words >= 150) {
      const parts = new Set(K.positions.map(p => Math.min(2, Math.floor(p / A.words * 3))));
      add(parts.size >= 3 ? 'good' : 'ok', 1, t(parts.size >= 3 ? 'c_spread_good' : 'c_spread_ok'));
    }
  }

  // headings
  const h1 = A.headings.filter(h => h.tag === 'h1').length;
  add(h1 > 1 ? 'bad' : 'good', 1, h1 > 1 ? t('c_h1_many', { n: h1 }) : t(h1 ? 'c_h1_one' : 'c_h1_none'));
  const subs = A.headings.filter(h => h.tag !== 'h1');
  if (subs.length) add('good', 1, t('c_subs_yes', { n: subs.length }));
  else add(A.words >= 300 ? 'bad' : 'ok', 1, t('c_subs_no'));
  if (kw && subs.length) {
    const hits = subs.map(h => phraseCount(h.toks, kw.toks) > 0 ? 2 : hasAllWords(h.toks, kw.toks) ? 1 : 0);
    const x = hits.filter(v => v === 2).length, p = hits.filter(v => v === 1).length;
    if (x && x === subs.length && subs.length >= 4) add('ok', 2, t('c_kwheads_all', { y: subs.length }));
    else if (x) add('good', 2, t('c_kwheads_yes', { x, y: subs.length }));
    else if (p) add('ok', 2, t('c_kwheads_part', { x: p }));
    else add('bad', 2, t('c_kwheads_no'));
  }

  // extra keywords
  A.kws.extras.forEach(k => { const c = phraseCount(A.tokens, k.toks); add(c ? 'good' : 'ok', 1, t(c ? 'c_extra_yes' : 'c_extra_no', { k: k.text, c })); });

  // images
  if (!A.images.length) add('ok', 1, t('c_img_none'));
  else {
    const miss = A.images.filter(i => !i.alt).length;
    add(miss ? 'bad' : 'good', 2, miss ? t('c_alt_missing', { n: miss }) : t('c_alt_all'));
    if (kw) add(K.altHits ? 'good' : 'ok', 1, K.altHits ? t('c_kwalt_yes', { x: K.altHits }) : t('c_kwalt_no'));
  }

  // links
  const li = A.links.filter(l => l.type === 'internal').length, le = A.links.filter(l => l.type === 'external').length;
  const needDom = !A.dom && A.links.some(l => /^(https?:)?\/\//i.test(l.href));
  add(li ? 'good' : 'ok', 1, (li ? t('c_int_yes', { n: li }) : t('c_int_no')) + (needDom ? t('c_int_dom') : ''));
  add(le ? 'good' : 'ok', 1, le ? t('c_ext_yes', { n: le }) : t('c_ext_no'));
  const emptyA = A.links.filter(l => !l.text && !l.el.querySelector('img')).length;
  if (emptyA) add('bad', 1, t('c_anchor_empty', { n: emptyA }));

  const val = { good: 1, ok: 0.5, bad: 0 };
  const tw = C.reduce((a, c) => a + c.w, 0);
  const score = Math.round(C.reduce((a, c) => a + c.w * val[c.st], 0) / tw * 100);
  return { checks: C, score, K };
}

/* ---------------- render ---------------- */
const lenStatus = (n, lo, hi, lo2, hi2) => !n ? '' : n < lo2 || n > hi2 ? 'bad' : n < lo || n > hi ? 'ok' : 'good';
const scoreCls = s => s >= 80 ? 'good' : s >= 50 ? 'ok' : 'bad';
function fmtTime(mins) {
  const total = Math.round(mins * 60);
  if (total < 60) return `${total} ${t('sec')}`;
  const m = Math.floor(total / 60), s = total % 60;
  return s ? `${m} ${t('min')} ${s} ${t('sec')}` : `${m} ${t('min')}`;
}
const mark = v => v === true || v === 2 ? '<span class="yes">✓</span>' : v === 1 ? '<span class="mid">~</span>' : '<span class="no">✗</span>';

let lastA = null;
function render() {
  const A = analyze(); lastA = A;
  const R = runChecks(A);
  const kw = A.kws.focus, K = R.K;

  // summary + live
  $('#sWords').textContent = nf(A.words, 0);
  $('#sChars').textContent = nf(A.chars, 0);
  $('#liveCount').textContent = t('wordsN', { n: nf(A.words, 0) });
  $('#sDensity').textContent = kw ? nf(K.density, 2) + '%' : '–';
  const blank = !A.words && !A.title && !A.meta && !A.slug && !kw;
  const sc = $('#sScore'); sc.textContent = blank ? '–' : R.score; sc.className = 'score-badge ' + (blank ? '' : scoreCls(R.score));
  editor.classList.toggle('is-empty', !editor.textContent.trim() && !editor.querySelector('img'));

  // meters
  const tl = [...A.title].length, ml = [...A.meta].length;
  const tb = $('#titleBar'); tb.style.width = Math.min(100, tl / 60 * 100) + '%'; tb.className = lenStatus(tl, 30, 60, 20, 70);
  const mb = $('#metaBar'); mb.style.width = Math.min(100, ml / 160 * 100) + '%'; mb.className = lenStatus(ml, 120, 160, 70, 180);
  $('#titleCount').textContent = `${tl} / 60`;
  $('#metaCount').textContent = `${ml} / 160`;

  // serp
  const host = A.dom || 'example.com';
  $('#slugPre').textContent = host + '/';
  const slugParts = A.slug.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  $('#pUrl').textContent = ['https://' + host, ...slugParts].join(' › ');
  const h1 = A.headings.find(h => h.tag === 'h1');
  const st = A.title || (h1 && h1.text) || '';
  const cut = (s, n) => [...s].length > n ? [...s].slice(0, n - 1).join('').replace(/\s+\S*$/, '') + ' …' : s;
  $('#pTitle').innerHTML = st ? esc(cut(st, 62)) : `<span class="ph">${t('titleFallback')}</span>`;
  if (A.meta) {
    let d = esc(cut(A.meta, 160));
    const srcs = [kw, ...A.kws.extras].filter(Boolean).map(k => kwRegexSource(k.text)).filter(Boolean);
    if (srcs.length) { try { d = d.replace(new RegExp(srcs.join('|'), 'giu'), m => `<b>${m}</b>`); } catch (e) { } }
    $('#pDesc').innerHTML = d;
  } else $('#pDesc').innerHTML = `<span class="ph">${t('descFallback')}</span>`;

  // score ring
  $('#scoreNum').textContent = blank ? '–' : R.score;
  $('#scoreLbl').textContent = blank ? '' : t('s_' + scoreCls(R.score));
  const ring = $('#ringFg'); ring.style.strokeDashoffset = 314.16 * (1 - (blank ? 0 : R.score) / 100); ring.setAttribute('class', 'ring-fg ' + (blank ? '' : scoreCls(R.score)));

  // keyword map
  renderKwMap(A, kw);

  // checks
  const order = ['bad', 'ok', 'good'];
  $('#checks').innerHTML = order.map(s => {
    const list = R.checks.filter(c => c.st === s); if (!list.length) return '';
    return `<div class="grp"><h4><span class="dot ${s}"></span>${t('g_' + s)} <span class="cnt">(${list.length})</span></h4>` +
      list.map(c => `<div class="chk"><span class="dot ${c.st}"></span><div>${c.msg}</div></div>`).join('') + '</div>';
  }).join('');

  renderDensity(A, kw, K);
  renderStats(A);
  updateHighlights();
}

function renderKwMap(A, kw) {
  const el = $('#kwMap');
  if (!kw) { el.innerHTML = `<div class="notice">${t('needKw')}</div>`; return; }
  const list = [kw, ...A.kws.extras.slice(0, 3)];
  const S = list.map(k => kwStats(A, k));
  const subs = A.headings;
  const row = (label, fn) => `<tr><td>${label}</td>${S.map(fn).join('')}</tr>`;
  let h = '<div class="kwtable-wrap"><table class="kwtable"><thead><tr><th></th>' +
    list.map((k, i) => `<th title="${esc(k.text)}">${i ? esc(k.text) : esc(k.text) + ' ★'}</th>`).join('') + '</tr></thead><tbody>';
  h += row(t('r_title'), s => `<td>${mark(s.titlePos >= 0 ? true : s.titlePart ? 1 : false)}</td>`);
  h += row(t('r_meta'), s => `<td>${mark(s.inMeta)}</td>`);
  h += row(t('r_slug'), s => `<td>${mark(s.inSlug)}</td>`);
  h += row(t('r_intro'), s => `<td>${mark(s.inIntro)}</td>`);
  h += row(t('r_heads'), s => { const x = s.headHits.filter(v => v === 2).length; return `<td><span class="${x ? 'yes' : 'no'}">${x}</span>/${subs.length}</td>`; });
  h += row(t('r_body'), s => `<td><span class="${s.count ? 'yes' : 'no'}">${s.count}×</span></td>`);
  h += row(t('r_density'), (s, i) => { const c = !s.count ? 'no' : i === 0 && (s.density < 0.5 || s.density > 2.5) ? (s.density > 3.5 ? 'no' : 'mid') : 'yes'; return `<td><span class="${c}">${nf(s.density, 2)}%</span></td>`; });
  h += row(t('r_alt'), s => `<td>${A.images.length ? `<span class="${s.altHits ? 'yes' : 'no'}">${s.altHits}</span>/${A.images.length}` : '–'}</td>`);
  h += '</tbody></table></div>';
  h += `<h3 class="sub">${t('headsTitle')}</h3>`;
  if (!subs.length) h += `<div class="empty">${t('noHeads')}</div>`;
  else h += '<ul class="heads">' + subs.map((x, i) => `<li><span class="tag">${x.tag.toUpperCase()}</span><span class="ht">${esc(x.text)}</span>${mark(S[0].headHits[i])}</li>`).join('') + '</ul>';
  el.innerHTML = h;
}

function renderDensity(A, kw, K) {
  const el = $('#density');
  if (!A.words) { el.innerHTML = `<div class="empty">${t('noText')}</div>`; return; }
  const n = prefs.n, stop = prefs.stop, m = new Map(), tk = A.tokens;
  for (let i = 0; i + n <= tk.length; i++) {
    const g = tk.slice(i, i + n);
    if (n === 1 && /^\d+$/.test(g[0])) continue;
    if (stop && (STOP.has(g[0]) || STOP.has(g[n - 1]))) continue;
    const k = g.join(' '); m.set(k, (m.get(k) || 0) + 1);
  }
  const rows = [...m].filter(([, c]) => n === 1 || c > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 20);
  const kwSet = new Set([kw, ...A.kws.extras].filter(Boolean).map(k => k.toks.join(' ')));
  const max = rows.length ? rows[0][1] : 1;
  let h = '';
  if (kw) h += `<div class="kwcard"><div>${t('kwCard', { k: kw.text })}<br><small>${t('kwCardSub', { c: K.count, w: nf(A.words, 0) })}</small></div><b>${nf(K.density, 2)}%</b></div>`;
  if (!rows.length) h += `<div class="empty">${t('noText')}</div>`;
  else h += `<table class="dtable"><thead><tr><th>Keyword</th><th style="text-align:right">×</th><th style="text-align:right">%</th></tr></thead><tbody>` +
    rows.map(([k, c]) => {
      const p = c / A.words * 100;
      return `<tr data-k="${esc(k)}" class="${kwSet.has(k) ? 'is-kw' : ''} ${p > 3 ? 'warn' : ''}"><td class="w">${esc(k)}<div class="dbar"><i style="width:${c / max * 100}%"></i></div></td><td class="num">${c}</td><td class="num pct">${nf(p, 2)}%</td></tr>`;
    }).join('') + '</tbody></table>';
  el.innerHTML = h;
}

function renderStats(A) {
  const S = [
    ['st_words', nf(A.words, 0)], ['st_unique', nf(A.unique, 0)], ['st_chars', nf(A.chars, 0)], ['st_charsNo', nf(A.charsNo, 0)],
    ['st_sent', nf(A.sentences, 0)], ['st_para', nf(A.paras.length, 0)], ['st_heads', nf(A.headings.length, 0)], ['st_avgSent', nf(A.avgSent, 1)],
    ['st_longSent', nf(A.longest, 0)], ['st_avgWord', nf(A.avgWord, 1)], ['st_read', fmtTime(A.words / 200)], ['st_speak', fmtTime(A.words / 130)]
  ];
  $('#stats').innerHTML = S.map(([k, v]) => `<div class="stat"><b>${v}</b><span>${t(k)}</span></div>`).join('');

  const li = A.links.filter(l => l.type === 'internal').length, le = A.links.filter(l => l.type === 'external').length;
  $('#linkSum').textContent = A.links.length ? t('linkSum', { i: li, e: le }) : '';
  $('#linkList').innerHTML = A.links.length ? '<ul class="list">' + A.links.map((l, i) =>
    `<li class="clickable" data-link="${i}"><span class="badge ${l.type}">${t(l.type)}</span><div class="lt"><div>${l.text ? esc(l.text) : t('emptyAnchor')}</div><small>${esc(l.href)}</small></div></li>`).join('') + '</ul>'
    : `<div class="empty">${t('noLinks')}</div>`;

  const miss = A.images.filter(i => !i.alt).length;
  $('#imgSum').textContent = A.images.length ? t('imgSum', { n: A.images.length, m: miss }) : '';
  $('#imgList').innerHTML = A.images.length ? '<ul class="list">' + A.images.map((im, i) => {
    const name = im.src.startsWith('data:') ? '(embedded)' : im.src.split(/[?#]/)[0].split('/').pop() || im.src;
    return `<li class="clickable" data-img="${i}"><img class="thumb" src="${esc(im.src)}" alt=""><div class="lt"><div>${im.alt ? esc(im.alt) : `<span class="badge noalt">${t('noAlt')}</span>`}</div><small>${esc(name)}</small></div></li>`;
  }).join('') + '</ul>' : `<div class="empty">${t('noImages')}</div>`;
}

/* ---------------- highlight (CSS Custom Highlight API) ---------------- */
function updateHighlights() {
  const ok = typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined';
  if (!ok) return;
  CSS.highlights.delete('kw-focus'); CSS.highlights.delete('kw-extra');
  if (!prefs.hl || !lastA) return;
  const { focus, extras } = lastA.kws;
  const mkRe = list => { const s = list.filter(Boolean).map(k => kwRegexSource(k.text)).filter(Boolean); return s.length ? new RegExp(s.join('|'), 'giu') : null; };
  const reF = mkRe([focus]), reE = mkRe(extras);
  if (!reF && !reE) return;
  const rf = [], re = [];
  const w = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = w.nextNode())) {
    for (const [rx, arr] of [[reF, rf], [reE, re]]) {
      if (!rx) continue; rx.lastIndex = 0; let m;
      while ((m = rx.exec(node.data))) { const r = new Range(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length); arr.push(r); if (!m[0].length) rx.lastIndex++; }
    }
  }
  if (rf.length) CSS.highlights.set('kw-focus', new Highlight(...rf));
  if (re.length) CSS.highlights.set('kw-extra', new Highlight(...re));
}

/* ---------------- scheduling & autosave ---------------- */
let rT = 0, sT = 0;
function schedule() { clearTimeout(rT); rT = setTimeout(render, 160); clearTimeout(sT); sT = setTimeout(saveDoc, 600); }
function saveDoc() {
  const ok = store.set(DOC_KEY, { html: editor.innerHTML, focus: F.focus.value, extra: F.extra.value, title: F.title.value, slug: F.slug.value, meta: F.meta.value, domain: F.domain.value });
  const s = $('#savedStatus'); s.textContent = t(ok ? 'saved' : 'saveFail'); s.classList.toggle('fail', !ok);
}

/* ---------------- sanitizer ---------------- */
const ALLOWED = { P: 'p', H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h5', H6: 'h6', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', A: 'a', IMG: 'img', BR: 'br', SUB: 'sub', SUP: 'sup' };
const DROP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'HEAD', 'META', 'LINK', 'TITLE', 'SVG', 'CANVAS', 'VIDEO', 'AUDIO', 'FORM', 'INPUT', 'BUTTON', 'SELECT', 'TEXTAREA', 'TEMPLATE', 'NAV']);
const BLOCKISH = new Set(['DIV', 'SECTION', 'ARTICLE', 'MAIN', 'HEADER', 'FOOTER', 'ASIDE', 'FIGURE', 'FIGCAPTION', 'TR', 'DD', 'DT', 'PRE', 'ADDRESS', 'CENTER', 'TABLE', 'TBODY', 'THEAD', 'TFOOT', 'DL']);
const BLOCK_SEL = 'p,h1,h2,h3,h4,h5,h6,ul,ol,li,blockquote,div,section,article,table,tr,figure,pre';
function sanitize(html, wrapTop) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const out = document.createElement('div');
  const walk = (src, dst) => {
    for (const n of Array.from(src.childNodes)) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.data)); continue; }
      if (n.nodeType !== 1) continue;
      const tg = n.tagName; if (DROP.has(tg)) continue;
      const st = (n.getAttribute('style') || '').toLowerCase();
      let map = ALLOWED[tg];
      const alignOf = () => { const m = st.match(/text-align:\s*(left|center|right|justify)/); return m ? m[1] : (tg === 'CENTER' ? 'center' : (n.getAttribute('align') || '').toLowerCase().replace(/^(left|center|right|justify)$/, '$1').replace(/^(?!left$|center$|right$|justify$).*/, '')); };
      if ((tg === 'B' || tg === 'STRONG') && /font-weight:\s*(normal|[1-4]00)/.test(st)) map = null;
      if (tg === 'SPAN' || tg === 'FONT') {
        const bold = /font-weight:\s*(bold|[6-9]00)/.test(st), it = /font-style:\s*italic/.test(st);
        if (bold || it) {
          let outer = null, inner = null;
          if (bold) { outer = inner = document.createElement('strong'); }
          if (it) { const e = document.createElement('em'); if (inner) inner.appendChild(e); else outer = e; inner = e; }
          dst.appendChild(outer); walk(n, inner); continue;
        }
      }
      if (map === 'img') {
        const s = n.getAttribute('src') || '';
        if (!s || /^\s*(javascript|vbscript):/i.test(s)) continue;
        const el = document.createElement('img'); el.setAttribute('src', s); el.setAttribute('alt', n.getAttribute('alt') || '');
        ['title', 'width', 'height'].forEach(a => { const v = n.getAttribute(a); if (v) el.setAttribute(a, v); });
        dst.appendChild(el); continue;
      }
      if (map === 'a') {
        const h = n.getAttribute('href') || '';
        if (!h || /^\s*(javascript|data|vbscript):/i.test(h)) { walk(n, dst); continue; }
        const el = document.createElement('a'); el.setAttribute('href', h);
        ['title', 'target', 'rel'].forEach(a => { const v = n.getAttribute(a); if (v) el.setAttribute(a, v); });
        dst.appendChild(el); walk(n, el); continue;
      }
      if (map) { const el = document.createElement(map); const al = /^(p|h[1-6]|li|blockquote)$/.test(map) ? alignOf() : ''; if (al) el.style.textAlign = al; dst.appendChild(el); walk(n, el); continue; }
      if (BLOCKISH.has(tg)) {
        if (n.querySelector(BLOCK_SEL)) walk(n, dst);
        else { const p = document.createElement('p'); const al = alignOf(); if (al) p.style.textAlign = al; dst.appendChild(p); walk(n, p); }
        continue;
      }
      if (tg === 'TD' || tg === 'TH') { walk(n, dst); dst.appendChild(document.createTextNode(' ')); continue; }
      walk(n, dst);
    }
  };
  walk(doc.body, out);
  // remove empty blocks
  out.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,blockquote,strong,em,u').forEach(e => { if (!e.textContent.trim() && !e.querySelector('img,br')) e.remove(); });
  out.querySelectorAll('ul,ol').forEach(e => { if (!e.querySelector('li')) e.remove(); });
  if (wrapTop) {
    // wrap top-level inline runs in <p>
    const isBlock = n => n.nodeType === 1 && /^(P|H[1-6]|UL|OL|BLOCKQUOTE)$/.test(n.tagName);
    let p = null;
    for (const n of Array.from(out.childNodes)) {
      if (isBlock(n)) { p = null; continue; }
      if (n.nodeType === 3 && !n.data.trim() && !p) { n.remove(); continue; }
      if (!p) { p = document.createElement('p'); out.insertBefore(p, n); }
      p.appendChild(n);
    }
  }
  return out.innerHTML.trim();
}
const hasBlocks = html => /<(p|h[1-6]|ul|ol|blockquote)[\s>]/i.test(html);

/* ---------------- custom undo for whole-document operations ---------------- */
const opUndo = [], opRedo = [];
function docOp(fn) {
  const before = editor.innerHTML; fn(); const after = editor.innerHTML;
  if (before !== after) { opUndo.push({ before, after }); if (opUndo.length > 30) opUndo.shift(); opRedo.length = 0; }
  schedule();
}
function doUndo() {
  const top = opUndo[opUndo.length - 1];
  if (top && editor.innerHTML === top.after) { opUndo.pop(); editor.innerHTML = top.before; opRedo.push(top); schedule(); return; }
  document.execCommand('undo'); schedule();
}
function doRedo() {
  const top = opRedo[opRedo.length - 1];
  if (top && editor.innerHTML === top.before) { opRedo.pop(); editor.innerHTML = top.after; opUndo.push(top); schedule(); return; }
  document.execCommand('redo'); schedule();
}

/* ---------------- selection helpers ---------------- */
let savedRange = null;
function saveSel() {
  const s = getSelection();
  if (s.rangeCount && editor.contains(s.getRangeAt(0).commonAncestorContainer)) savedRange = s.getRangeAt(0).cloneRange();
}
function restoreSel() {
  editor.focus();
  if (savedRange && editor.contains(savedRange.commonAncestorContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); }
}
function exec(cmd, val) { document.execCommand(cmd, false, val); schedule(); }
function ensureParagraph() {
  if (!editor.textContent.trim() && !editor.querySelector('img,ul,ol,h1,h2,h3,h4')) {
    editor.innerHTML = '<p><br></p>';
    const r = document.createRange(); r.setStart(editor.firstChild, 0); r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
}
function syncBlockSel() {
  const s = getSelection(); if (!s.rangeCount) return;
  let n = s.anchorNode; if (!n || !editor.contains(n)) return;
  if (n.nodeType === 3) n = n.parentNode;
  const b = n.closest && n.closest('h1,h2,h3,h4,blockquote,p,li');
  const v = b && editor.contains(b) ? b.tagName.toLowerCase() : 'p';
  $('#blockSel').value = /^(h1|h2|h3|h4|blockquote)$/.test(v) ? v : 'p';
}

/* ---------------- text node utilities ---------------- */
function textNodesIn(range) {
  const root = range ? range.commonAncestorContainer : editor;
  const out = [];
  if (root.nodeType === 3) { out.push(root); return out; }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; while ((n = w.nextNode())) if (!range || range.intersectsNode(n)) out.push(n);
  return out;
}
const blockOf = n => { let e = n.parentNode; while (e && e !== editor && !/^(P|H[1-6]|LI|BLOCKQUOTE|DIV)$/.test(e.tagName)) e = e.parentNode; return e; };

/* ---------------- case transform ---------------- */
const SMALL = new Set('dan di ke dari yang untuk atau pada dengan dalam of the and in on a an to for or at by as but nor vs via'.split(' '));
function changeCase(mode) {
  const r = savedRange && !savedRange.collapsed && editor.contains(savedRange.commonAncestorContainer) ? savedRange : null;
  docOp(() => {
    const nodes = textNodesIn(r);
    const segs = nodes.map(n => ({ n, s: r && n === r.startContainer ? r.startOffset : 0, e: r && n === r.endContainer ? r.endOffset : n.data.length }));
    let prevBlock = null, startNext = true;
    for (const sg of segs) {
      const blk = blockOf(sg.n); if (blk !== prevBlock) { startNext = true; prevBlock = blk; }
      const part = sg.n.data.slice(sg.s, sg.e);
      let out;
      if (mode === 'upper') out = part.toUpperCase();
      else if (mode === 'lower') out = part.toLowerCase();
      else if (mode === 'title') {
        out = part.toLowerCase().replace(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu, (w) => {
          const first = startNext; startNext = false;
          return !first && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1);
        });
      } else {
        let o = ''; for (const ch of part.toLowerCase()) {
          if (startNext && /\p{L}/u.test(ch)) { o += ch.toUpperCase(); startNext = false; }
          else { o += ch; if (/[.!?…]/.test(ch)) startNext = true; else if (/[\p{L}\p{N}]/u.test(ch)) startNext = false; }
        } out = o;
      }
      if (out !== part) sg.n.data = sg.n.data.slice(0, sg.s) + out + sg.n.data.slice(sg.e);
    }
  });
}

/* ---------------- find & replace ---------------- */
function findRegex() {
  const q = $('#fdQ').value; if (!q) return null;
  let src = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if ($('#fdWhole').checked) src = '(?<![\\p{L}\\p{N}])' + src + '(?![\\p{L}\\p{N}])';
  try { return new RegExp(src, 'gu' + ($('#fdCase').checked ? '' : 'i')); } catch (e) { return null; }
}
function countMatches() {
  const re = findRegex(); if (!re) return 0;
  return textNodesIn(null).reduce((a, n) => a + (n.data.match(re) || []).length, 0);
}
function updateFindCount() { const q = $('#fdQ').value; $('#fdCount').textContent = q ? t('found', { n: countMatches() }) : ''; }
function replaceAll() {
  const re = findRegex(); if (!re) return;
  const rep = $('#fdR').value; let total = 0;
  docOp(() => { textNodesIn(null).forEach(n => { const d = n.data.replace(re, () => { total++; return rep; }); if (d !== n.data) n.data = d; }); });
  toast(t('replaced', { n: total }));
}

/* ---------------- dialogs ---------------- */
$$('dialog button[value="cancel"]').forEach(b => { b.type = 'button'; b.addEventListener('click', () => b.closest('dialog').close('cancel')); });
function openDialog(dlg, onOk, focusEl) {
  dlg.returnValue = '';
  dlg.onclose = () => { if (dlg.returnValue === 'ok') onOk(); };
  dlg.showModal();
  if (focusEl) setTimeout(() => focusEl.focus(), 30);
}

function linkDialog(existing) {
  saveSel();
  const dlg = $('#dlgLink');
  $('h3', dlg).textContent = t(existing ? 'm_linkEdit' : 'm_link');
  $('#lnUrl').value = existing ? existing.getAttribute('href') : '';
  $('#lnText').value = existing ? existing.textContent : '';
  $('#lnNew').checked = existing ? existing.getAttribute('target') === '_blank' : false;
  openDialog(dlg, () => {
    const url = $('#lnUrl').value.trim(), text = $('#lnText').value, nt = $('#lnNew').checked;
    const apply = a => { a.setAttribute('href', url); if (nt) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); } else { a.removeAttribute('target'); } };
    if (existing) {
      docOp(() => { if (!url) { existing.replaceWith(...existing.childNodes); return; } apply(existing); if (text && text !== existing.textContent) existing.textContent = text; });
      return;
    }
    if (!url) return;
    restoreSel();
    const sel = getSelection();
    if (sel.toString() && !text) {
      document.execCommand('createLink', false, url);
      let n = getSelection().anchorNode; n = n && (n.nodeType === 3 ? n.parentNode : n);
      const a = (n && n.closest && n.closest('a')) || $$('a', editor).find(x => x.getAttribute('href') === url);
      if (a && nt) apply(a);
    } else {
      exec('insertHTML', `<a href="${esc(url)}"${nt ? ' target="_blank" rel="noopener"' : ''}>${esc(text || sel.toString() || url)}</a>`);
    }
    schedule();
  }, $('#lnUrl'));
}

function imageDialog(existing) {
  if (!existing) saveSel();
  const dlg = $('#dlgImg');
  $('#imgDlgTitle').textContent = t(existing ? 'm_imageEdit' : 'm_image');
  $('#imSrc').value = existing ? (existing.getAttribute('src').startsWith('data:') ? '(embedded)' : existing.getAttribute('src')) : '';
  $('#imSrc').disabled = !!(existing && existing.getAttribute('src').startsWith('data:'));
  $('#imAlt').value = existing ? existing.getAttribute('alt') || '' : '';
  openDialog(dlg, () => {
    const src = $('#imSrc').value.trim(), alt = $('#imAlt').value.trim();
    if (existing) {
      docOp(() => { if (!$('#imSrc').disabled && src) existing.setAttribute('src', src); existing.setAttribute('alt', alt); });
      return;
    }
    if (!src) return;
    restoreSel();
    exec('insertHTML', `<img src="${esc(src)}" alt="${esc(alt)}">`);
  }, existing ? $('#imAlt') : $('#imSrc'));
}

function insertImageFile(file, range) {
  const rd = new FileReader();
  rd.onload = () => {
    if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); } else restoreSel();
    const id = 'img' + Date.now();
    exec('insertHTML', `<img src="${rd.result}" alt="" data-new="${id}">`);
    const img = editor.querySelector(`img[data-new="${id}"]`);
    if (img) { img.removeAttribute('data-new'); imageDialog(img); }
  };
  rd.readAsDataURL(file);
}

/* ---------------- file import ---------------- */
async function unzipEntry(buf, name) {
  const dv = new DataView(buf), dec = new TextDecoder();
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip');
  const count = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
  for (let k = 0; k < count; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
    const fname = dec.decode(new Uint8Array(buf, p + 46, nlen));
    if (fname === name) {
      const ln = dv.getUint16(lho + 26, true), le = dv.getUint16(lho + 28, true);
      const data = new Uint8Array(buf, lho + 30 + ln + le, csize);
      if (method === 0) return dec.decode(data);
      if (method === 8) {
        if (typeof DecompressionStream === 'undefined') throw new Error('browser too old');
        const out = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
        return dec.decode(out);
      }
      throw new Error('unsupported compression');
    }
    p += 46 + nlen + elen + clen;
  }
  return null;
}
async function docxToHtml(buf) {
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const xml = await unzipEntry(buf, 'word/document.xml'); if (!xml) throw new Error('word/document.xml not found');
  const relsXml = await unzipEntry(buf, 'word/_rels/document.xml.rels');
  const rels = {};
  if (relsXml) { const rd = new DOMParser().parseFromString(relsXml, 'application/xml'); Array.from(rd.getElementsByTagName('Relationship')).forEach(r => rels[r.getAttribute('Id')] = r.getAttribute('Target')); }
  const d = new DOMParser().parseFromString(xml, 'application/xml');
  const kids = (el, nm) => Array.from(el.childNodes).filter(c => c.nodeType === 1 && c.namespaceURI === W && c.localName === nm);
  const kid = (el, nm) => kids(el, nm)[0];
  const on = el => el && !/^(0|false|off)$/i.test(el.getAttributeNS(W, 'val') || '');
  let hasImg = false;
  const runHtml = r => {
    let txt = '';
    for (const c of Array.from(r.childNodes)) {
      if (c.nodeType !== 1 || c.namespaceURI !== W) { if (c.nodeType === 1 && /drawing|pict/.test(c.localName)) hasImg = true; continue; }
      if (c.localName === 't') txt += esc(c.textContent);
      else if (c.localName === 'tab') txt += ' ';
      else if (c.localName === 'br' || c.localName === 'cr') txt += '<br>';
      else if (c.localName === 'drawing' || c.localName === 'pict') hasImg = true;
    }
    if (!txt) return '';
    const pr = kid(r, 'rPr');
    if (pr && on(kid(pr, 'i'))) txt = `<em>${txt}</em>`;
    if (pr && on(kid(pr, 'b'))) txt = `<strong>${txt}</strong>`;
    return txt;
  };
  const inline = el => Array.from(el.childNodes).map(c => {
    if (c.nodeType !== 1 || c.namespaceURI !== W) return '';
    if (c.localName === 'r') return runHtml(c);
    if (c.localName === 'hyperlink') {
      const id = c.getAttributeNS(RNS, 'id'); const anc = c.getAttributeNS(W, 'anchor');
      const href = id && rels[id] ? rels[id] : anc ? '#' + anc : '';
      const inner = inline(c); return href ? `<a href="${esc(href)}">${inner}</a>` : inner;
    }
    if (/^(ins|smartTag|sdt|sdtContent|fldSimple)$/.test(c.localName)) return inline(c);
    return '';
  }).join('');
  const out = []; let list = null;
  const body = d.getElementsByTagNameNS(W, 'body')[0];
  Array.from(body.getElementsByTagNameNS(W, 'p')).forEach(p => {
    const pPr = kid(p, 'pPr'); const styleEl = pPr && kid(pPr, 'pStyle');
    const style = styleEl ? styleEl.getAttributeNS(W, 'val') || '' : '';
    const html = inline(p).trim();
    const isList = (pPr && kid(pPr, 'numPr')) || /list|daftar/i.test(style);
    if (isList && html) { if (!list) { list = []; } list.push(`<li>${html}</li>`); return; }
    if (list && html) { out.push(`<ul>${list.join('')}</ul>`); list = null; }
    if (!html) return;
    let m = style.match(/(?:heading|judul|berkas|kop)\s*([1-6])/i);
    if (m) { const lv = Math.min(4, +m[1]); out.push(`<h${lv}>${html.replace(/<\/?(strong|em)>/g, '')}</h${lv}>`); }
    else if (/^title$/i.test(style)) out.push(`<h1>${html.replace(/<\/?(strong|em)>/g, '')}</h1>`);
    else if (/quote|kutipan/i.test(style)) out.push(`<blockquote><p>${html}</p></blockquote>`);
    else out.push(`<p>${html}</p>`);
  });
  if (list) out.push(`<ul>${list.join('')}</ul>`);
  return { html: out.join('\n'), hasImg };
}
function mdInline(s) {
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, '<img src="$2" alt="$1">');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (m, a, b) => `<strong>${a || b}</strong>`);
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/(^|\W)_([^_\s][^_]*)_(?=\W|$)/g, '$1<em>$2</em>');
  s = s.replace(/`([^`]+)`/g, '$1');
  return s;
}
function mdToHtml(md) {
  const out = []; let para = [], list = null;
  const fp = () => { if (para.length) { out.push('<p>' + mdInline(para.join(' ')) + '</p>'); para = []; } };
  const fl = () => { if (list) { out.push(`<${list.t}>` + list.items.map(i => '<li>' + mdInline(i) + '</li>').join('') + `</${list.t}>`); list = null; } };
  md.replace(/\r/g, '').split('\n').forEach(l => {
    let m;
    if (!l.trim()) { fp(); fl(); return; }
    if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) { fp(); fl(); const n = Math.min(4, m[1].length); out.push(`<h${n}>${mdInline(m[2])}</h${n}>`); return; }
    if ((m = l.match(/^\s*[-*+]\s+(.*)$/))) { fp(); if (!list || list.t !== 'ul') { fl(); list = { t: 'ul', items: [] }; } list.items.push(m[1]); return; }
    if ((m = l.match(/^\s*\d+[.)]\s+(.*)$/))) { fp(); if (!list || list.t !== 'ol') { fl(); list = { t: 'ol', items: [] }; } list.items.push(m[1]); return; }
    if ((m = l.match(/^>\s?(.*)$/))) { fp(); fl(); out.push('<blockquote><p>' + mdInline(m[1]) + '</p></blockquote>'); return; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(l.trim())) { fp(); fl(); return; }
    fl(); para.push(l.trim());
  });
  fp(); fl();
  return out.join('\n');
}
const textToHtml = txt => txt.replace(/\r/g, '').split('\n').filter(l => l.trim()).map(l => `<p>${esc(l.trim())}</p>`).join('\n');

async function loadFile(file) {
  const name = file.name || 'file', ext = (name.split('.').pop() || '').toLowerCase();
  try {
    if (file.type.startsWith('image/')) { insertImageFile(file); return; }
    let html, note = '';
    if (ext === 'docx') { const r = await docxToHtml(await file.arrayBuffer()); html = r.html; if (r.hasImg) note = t('docxImg'); }
    else if (ext === 'html' || ext === 'htm') {
      const raw = await file.text();
      const d = new DOMParser().parseFromString(raw, 'text/html');
      const tt = d.querySelector('title'), md = d.querySelector('meta[name="description" i]');
      if (tt && !F.title.value.trim()) F.title.value = tt.textContent.trim();
      if (md && !F.meta.value.trim()) F.meta.value = (md.getAttribute('content') || '').trim();
      const main = d.querySelector('article') || d.querySelector('main') || d.body;
      html = main ? main.innerHTML : raw;
    }
    else if (ext === 'md' || ext === 'markdown') html = mdToHtml(await file.text());
    else if (ext === 'txt' || file.type.startsWith('text/')) html = textToHtml(await file.text());
    else { toast(t('unsupported')); return; }
    const clean = sanitize(html, true);
    docOp(() => { editor.innerHTML = clean || '<p><br></p>'; });
    toast(t('loaded', { f: name }) + note);
  } catch (e) { toast(t('loadFail', { e: e.message || e })); }
}

/* ---------------- export ---------------- */
function cleanHtml() {
  return sanitize(editor.innerHTML, true)
    .replace(/<\/(p|h[1-6]|ul|ol|li|blockquote)>/g, '</$1>\n').replace(/<(ul|ol|blockquote)>/g, '<$1>\n').trim();
}
function download(name, content, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const fileBase = () => slugify(F.slug.value || F.title.value || F.focus.value) || 'artikel';
function buildHtmlDoc() {
  const A = lastA || analyze();
  const h1 = A.headings.find(h => h.tag === 'h1');
  const title = F.title.value.trim() || (h1 && h1.text) || 'Artikel';
  const dom = normDomain(F.domain.value), slug = F.slug.value.trim().replace(/^\/+/, '');
  return `<!doctype html>\n<html lang="${prefs.lang}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n` +
    (F.meta.value.trim() ? `<meta name="description" content="${esc(F.meta.value.trim())}">\n` : '') +
    (dom && slug ? `<link rel="canonical" href="https://${esc(dom)}/${esc(slug)}">\n` : '') +
    `</head>\n<body>\n<article>\n${cleanHtml()}\n</article>\n</body>\n</html>\n`;
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { } ta.remove(); return ok;
  }
}

/* ---------------- toast ---------------- */
let toastT = 0;
function toast(msg) { const el = $('#toast'); el.innerHTML = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3200); }

/* ---------------- sample ---------------- */
const SAMPLE_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360"><rect width="800" height="360" fill="#e8efe4"/><rect x="330" y="210" width="140" height="110" rx="10" fill="#b5653a"/><path d="M400 210c0-60-10-110 0-150" stroke="#3d7a3a" stroke-width="8" fill="none"/><ellipse cx="370" cy="110" rx="34" ry="14" fill="#5c9a4f" transform="rotate(-30 370 110)"/><ellipse cx="432" cy="140" rx="34" ry="14" fill="#5c9a4f" transform="rotate(25 432 140)"/><path d="M405 95q30 10 28 60q-4 10-10 0q0-40-20-52z" fill="#d93a2b"/><path d="M392 150q-26 8-24 52q4 9 9 0q0-34 18-44z" fill="#d93a2b"/><text x="400" y="345" font-family="Arial" font-size="16" fill="#6b675d" text-anchor="middle">cabai-di-pot.jpg</text></svg>');
const SAMPLE = {
  focus: 'menanam cabai di pot', extra: 'cabai rawit, pupuk organik',
  title: 'Cara Menanam Cabai di Pot untuk Pemula, Panen Terus!',
  slug: 'cara-menanam-cabai-di-pot', domain: 'example.com',
  meta: 'Panduan lengkap cara menanam cabai di pot untuk pemula: pilih benih, media tanam, penyiraman, hingga pemupukan agar cabai berbuah lebat di rumah.',
  html: `<p>Ingin punya stok cabai sendiri tanpa lahan luas? <strong>Menanam cabai di pot</strong> adalah solusi praktis untuk rumah dengan halaman sempit. Dengan perawatan yang tepat, satu pot bisa menghasilkan cabai segar selama berbulan-bulan.</p>
<p>Artikel ini membahas langkah demi langkah, mulai dari memilih benih sampai panen, khusus untuk pemula.</p>
<h2>Persiapan Sebelum Menanam Cabai di Pot</h2>
<p>Sebelum mulai, siapkan pot berdiameter minimal 30 cm dengan lubang drainase di bagian bawah. Pot yang terlalu kecil membuat akar sesak dan tanaman mudah stres.</p>
<ul><li>Benih cabai rawit atau cabai keriting yang sehat</li><li>Media tanam: tanah, kompos, dan sekam dengan perbandingan 2:1:1</li><li>Pupuk organik seperti pupuk kandang atau POC</li></ul>
<img src="${SAMPLE_IMG}" alt="Tanaman cabai rawit berbuah di dalam pot">
<h2>Langkah Menyemai Benih Cabai</h2>
<p>Rendam benih dalam air hangat selama 2–3 jam. Benih yang tenggelam biasanya lebih baik daripada yang mengapung. Setelah itu, semai di tray semai dan jaga kelembapannya.</p>
<p>Dalam 7–10 hari, benih akan berkecambah. Pindahkan bibit ke pot saat sudah memiliki 4–5 helai daun sejati.</p>
<h2>Perawatan Harian Agar Cabai Cepat Berbuah</h2>
<p>Cabai butuh sinar matahari langsung minimal 6 jam sehari. Siram pagi atau sore hari, cukup sampai tanah lembap, jangan sampai becek.</p>
<h3>Jadwal Pemupukan</h3>
<p>Berikan pupuk organik setiap dua minggu sekali. Saat tanaman mulai berbunga, kamu bisa menambahkan pupuk dengan kandungan kalium lebih tinggi. Baca juga panduan kami tentang <a href="/pupuk-organik-cair">cara membuat pupuk organik cair sendiri</a>.</p>
<h3>Mengatasi Hama</h3>
<p>Hama yang sering menyerang adalah kutu daun dan thrips. Semprotkan larutan air sabun atau pestisida nabati secara rutin. Informasi lebih lengkap tentang tanaman cabai bisa dibaca di <a href="https://id.wikipedia.org/wiki/Cabai" target="_blank" rel="noopener">Wikipedia</a>.</p>
<h2>Kapan Cabai Bisa Dipanen?</h2>
<p>Cabai rawit umumnya bisa dipanen 75–90 hari setelah tanam. Petik buah yang sudah berwarna merah merata agar rasa pedasnya maksimal. Dengan cara menanam cabai di pot seperti di atas, kamu bisa panen berkali-kali dari tanaman yang sama.</p>`
};

/* ---------------- i18n apply ---------------- */
function applyI18n() {
  document.documentElement.lang = prefs.lang;
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  editor.dataset.ph = t('editorPh');
  $$('.seg [data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === prefs.lang));
  render();
}

/* ---------------- events ---------------- */
document.execCommand('defaultParagraphSeparator', false, 'p');

// toolbar
$('#toolbar').addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b) e.preventDefault(); });
$('#toolbar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cmd === 'undo') return doUndo();
  if (b.dataset.cmd === 'redo') return doRedo();
  if (b.dataset.cmd) { restoreSel(); return exec(b.dataset.cmd); }
  const act = b.dataset.act;
  if (act === 'link') linkDialog(null);
  else if (act === 'image') imageDialog(null);
  else if (act === 'find') { saveSel(); const s = getSelection().toString(); if (s && s.length < 80) $('#fdQ').value = s; updateFindCount(); openDialog($('#dlgFind'), replaceAll, $('#fdQ')); }
  else if (act === 'hl') {
    if (!(typeof CSS !== 'undefined' && CSS.highlights)) { toast(t('noHighlight')); return; }
    prefs.hl = !prefs.hl; savePrefs(); b.classList.toggle('on', prefs.hl); updateHighlights();
  }
});
function syncAlign() {
  const s = getSelection(); if (!s.rangeCount) return;
  let n = s.anchorNode; if (!n || !editor.contains(n)) return;
  if (n.nodeType === 3) n = n.parentNode;
  const b = n.closest && n.closest('p,h1,h2,h3,h4,blockquote,li'); if (!b || !editor.contains(b)) return;
  const a = getComputedStyle(b).textAlign, v = a === 'center' ? 'justifyCenter' : (a === 'right' || a === 'end') ? 'justifyRight' : 'justifyLeft';
  $('#toolbar').querySelectorAll('[data-cmd^="justify"]').forEach(x => x.classList.toggle('on', x.dataset.cmd === v));
}
document.addEventListener('selectionchange', syncAlign);
editor.addEventListener('input', syncAlign);
$('#toolbar').addEventListener('click', () => setTimeout(syncAlign, 0));
$('#blockSel').addEventListener('change', e => { restoreSel(); exec('formatBlock', `<${e.target.value}>`); syncBlockSel(); });
$('#caseSel').addEventListener('change', e => { const v = e.target.value; e.target.value = ''; if (v) changeCase(v); });
['#fdQ', '#fdCase', '#fdWhole'].forEach(s => $(s).addEventListener('input', updateFindCount));

// editor
editor.addEventListener('input', schedule);
editor.addEventListener('focus', ensureParagraph);
document.addEventListener('selectionchange', () => { saveSel(); syncBlockSel(); });
editor.addEventListener('click', e => { const img = e.target.closest('img'); if (img) imageDialog(img); });
editor.addEventListener('dblclick', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); linkDialog(a); } });
editor.addEventListener('paste', e => {
  const cd = e.clipboardData; if (!cd) return;
  const files = Array.from(cd.files || []);
  if (files.length && files[0].type.startsWith('image/')) { e.preventDefault(); saveSel(); insertImageFile(files[0]); return; }
  const html = cd.getData('text/html'), text = cd.getData('text/plain');
  e.preventDefault();
  if ($('#plainPaste').checked || !html) {
    const lines = text.replace(/\r/g, '').split('\n');
    if (lines.length <= 1) exec('insertText', text);
    else exec('insertHTML', lines.filter(l => l.trim()).map(l => `<p>${esc(l)}</p>`).join(''));
  } else {
    const clean = sanitize(html, false);
    exec('insertHTML', clean || esc(text));
  }
});
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey; if (!mod) return;
  const k = e.key.toLowerCase();
  const inEditor = editor.contains(document.activeElement) || document.activeElement === editor;
  if (inEditor && k === 'z' && !e.shiftKey) { e.preventDefault(); doUndo(); }
  else if (inEditor && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); doRedo(); }
  else if (inEditor && k === 'k') { e.preventDefault(); const s = getSelection(); let n = s.anchorNode; n = n && (n.nodeType === 3 ? n.parentNode : n); const a = n && n.closest && n.closest('a'); linkDialog(a && editor.contains(a) ? a : null); }
  else if (k === 'h' && (inEditor || !document.querySelector('dialog[open]'))) { e.preventDefault(); $('[data-act="find"]').click(); }
});

// drag & drop
let dragDepth = 0;
const hasFiles = e => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
wrap.addEventListener('dragenter', e => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth++; wrap.classList.add('drag'); });
wrap.addEventListener('dragover', e => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
wrap.addEventListener('dragleave', e => { if (!hasFiles(e)) return; dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) wrap.classList.remove('drag'); });
wrap.addEventListener('drop', e => {
  if (!hasFiles(e)) return;
  e.preventDefault(); dragDepth = 0; wrap.classList.remove('drag');
  const f = e.dataTransfer.files[0]; if (!f) return;
  if (f.type.startsWith('image/')) {
    let r = null;
    if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(e.clientX, e.clientY);
    else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } }
    if (r && !editor.contains(r.startContainer)) r = null;
    editor.focus(); insertImageFile(f, r);
  } else loadFile(f);
});
window.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
window.addEventListener('drop', e => { if (hasFiles(e)) e.preventDefault(); });

// footer buttons
$('#openBtn').addEventListener('click', () => $('#fileInput').click());
$('#fileInput').addEventListener('change', e => { const f = e.target.files[0]; if (f) loadFile(f); e.target.value = ''; });
$('#dlHtml').addEventListener('click', () => download(fileBase() + '.html', buildHtmlDoc(), 'text/html;charset=utf-8'));
$('#dlTxt').addEventListener('click', () => {
  const A = lastA || analyze();
  const head = [F.title.value.trim(), F.meta.value.trim()].filter(Boolean).join('\n\n');
  download(fileBase() + '.txt', (head ? head + '\n\n---\n\n' : '') + A.blocks.map(b => b.text.trim()).join('\n\n') + '\n', 'text/plain;charset=utf-8');
});
$('#copyHtml').addEventListener('click', async () => toast(t((await copyText(cleanHtml())) ? 'copied' : 'copyFail')));
$('#clearBtn').addEventListener('click', () => { docOp(() => { editor.innerHTML = '<p><br></p>'; }); toast(t('cleared')); });
$('#sampleBtn').addEventListener('click', () => {
  docOp(() => { editor.innerHTML = SAMPLE.html; });
  F.focus.value = SAMPLE.focus; F.extra.value = SAMPLE.extra; F.title.value = SAMPLE.title; F.slug.value = SAMPLE.slug; F.meta.value = SAMPLE.meta; F.domain.value = SAMPLE.domain;
  schedule(); toast(t('sampleLoaded'));
});
$('#plainPaste').addEventListener('change', e => { prefs.plain = e.target.checked; savePrefs(); });

// fields
Object.values(F).forEach(el => el.addEventListener('input', schedule));
$('#slugBtn').addEventListener('click', () => {
  const src = F.title.value || F.focus.value; if (!src) return;
  let s = slugify(src).split('-');
  if (s.length > 6) s = s.filter(w => !STOP.has(w) || ['cara', 'tips'].includes(w));
  F.slug.value = s.join('-'); schedule();
});
F.slug.addEventListener('blur', () => { const v = F.slug.value; if (v && /[A-Z\s_]/.test(v)) { F.slug.value = v.split('/').map(slugify).filter(Boolean).join('/'); schedule(); } });

// tabs
function setTab(name) {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  $$('.panel').forEach(p => p.classList.toggle('on', p.id === 'tab-' + name));
  prefs.tab = name; savePrefs();
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

// density controls
$$('#tab-density .seg button').forEach(b => b.addEventListener('click', () => {
  prefs.n = +b.dataset.n; savePrefs();
  $$('#tab-density .seg button').forEach(x => x.classList.toggle('on', x === b)); render();
}));
$('#stopChk').addEventListener('change', e => { prefs.stop = e.target.checked; savePrefs(); render(); });
$('#density').addEventListener('click', e => {
  const tr = e.target.closest('tr[data-k]'); if (!tr) return;
  F.focus.value = tr.dataset.k; schedule(); toast(t('setKw', { k: tr.dataset.k }));
});

// link / image lists
$('#linkList').addEventListener('click', e => { const li = e.target.closest('[data-link]'); if (li && lastA) { const a = lastA.links[+li.dataset.link]; if (a) { a.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); linkDialog(a.el); } } });
$('#imgList').addEventListener('click', e => { const li = e.target.closest('[data-img]'); if (li && lastA) { const im = lastA.images[+li.dataset.img]; if (im) { im.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); imageDialog(im.el); } } });

// language & theme
$$('.seg [data-lang]').forEach(b => b.addEventListener('click', () => { prefs.lang = b.dataset.lang; savePrefs(); applyI18n(); }));
function applyTheme() { if (prefs.theme) document.documentElement.dataset.theme = prefs.theme; else delete document.documentElement.dataset.theme; }
$('#themeBtn').addEventListener('click', () => {
  const dark = prefs.theme ? prefs.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  prefs.theme = dark ? 'light' : 'dark'; savePrefs(); applyTheme();
});
window.addEventListener('beforeunload', saveDoc);

/* ---------------- init ---------------- */
applyTheme();
const doc = store.get(DOC_KEY, null);
if (doc) {
  editor.innerHTML = sanitize(doc.html || '', false);
  F.focus.value = doc.focus || ''; F.extra.value = doc.extra || ''; F.title.value = doc.title || '';
  F.slug.value = doc.slug || ''; F.meta.value = doc.meta || ''; F.domain.value = doc.domain || '';
}
$('#plainPaste').checked = !!prefs.plain;
$('#stopChk').checked = prefs.stop !== false;
$$('#tab-density .seg button').forEach(x => x.classList.toggle('on', +x.dataset.n === prefs.n));
$('#hlBtn').classList.toggle('on', !!prefs.hl);
setTab(prefs.tab || 'post');
applyI18n();
})();

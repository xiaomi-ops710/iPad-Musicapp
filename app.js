import { createGlass, engine } from './lib/components.js';

const APP_VERSION = 'v53'; // 更新するたびに上げる(sw.js の CACHE と揃える)
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* ============ ユーティリティ ============ */
const DLOG = [];
const dlog = (lv, ...a) => {
  const m = a.map(x => x instanceof Error ? x.name + ': ' + x.message : typeof x === 'object' ? (() => { try { return JSON.stringify(x); } catch { return String(x); } })() : String(x)).join(' ');
  const d = new Date(), t = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
  DLOG.push(`${t} [${lv}] ${m}`); if (DLOG.length > 300) DLOG.shift();
  try { const el = document.getElementById('ytmsg'); if (el && lv === 'ERR') el.textContent = m.slice(0, 80); } catch {}
};
addEventListener('error', e => dlog('ERR', 'JS', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
addEventListener('unhandledrejection', e => dlog('ERR', 'Promise', e.reason && (e.reason.message || e.reason)));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ja = (navigator.language || '').toLowerCase().startsWith('ja');
const T = {
  search: ['検索', 'Search'], home: ['ホーム', 'Home'], new: ['新着', 'New'], radio: ['ラジオ', 'Radio'],
  library: ['ライブラリ', 'Library'], pins: ['ピン', 'Pins'], recentAdded: ['最近追加した項目', 'Recently Added'], topPlayed: ['よく再生した項目', 'Most Played'], heavy: ['ヘビーローテーション', 'Heavy Rotation'], hist: ['最近の検索', 'Recent Searches'], clear: ['消去', 'Clear'],
  artists: ['アーティスト', 'Artists'], albums: ['アルバム', 'Albums'], songs: ['曲', 'Songs'],
  uploaded: ['ダウンロード済み', 'Downloaded'], playlists: ['プレイリスト', 'Playlists'], allPl: ['すべてのプレイリスト', 'All Playlists'],
  fav: ['お気に入りの曲', 'Favorite Songs'], edit: ['編集', 'Edit'], done: ['完了', 'Done'],
  topPicks: ['あなたへのおすすめ', 'Top Picks for You'], recent: ['最近再生した項目', 'Recently Played'],
  browse: ['カテゴリを見る', 'Browse Categories'], searchPh: ['アーティスト、曲、アルバム', 'Artists, Songs, Albums'],
  newPl: ['新規プレイリスト', 'Create New Playlist'], newFolder: ['新規フォルダ', 'Create New Folder'],
  play: ['再生', 'Play'], shuffle: ['シャッフル', 'Shuffle'], upload: ['曲をアップロード', 'Upload Songs'],
  addUrl: ['URLから追加', 'Add from URL'], madeFor: ['あなたのために', 'Made for You'], station: ['のステーション', "'s Station"],
  moodFor: ['今の気分に', 'Mood for You'], relax: ['リラックス', 'Relax'], relaxD: ['心を落ち着かせるサウンド', 'Soothing sounds to help you unwind'],
  charts: ['ヒットチャート', 'Hit Albums'], trending: ['トレンド（Audius・フル再生）', 'Trending (Audius · full tracks)'],
  noRecent: ['再生した曲がここに表示されます', 'Songs you play will appear here'],
  noSongs: ['ライブラリに曲がありません。<br>「曲をアップロード」またはストアから追加してください。', 'Your library is empty.<br>Upload songs or add them from search.'],
  loading: ['読み込み中…', 'Loading…'], err: ['取得できませんでした。通信状況を確認してください。', 'Could not load. Check your connection.'],
  noRes: ['結果が見つかりません', 'No results'], name: ['あなた', 'You'], nothing: ['再生中の項目なし', 'Not Playing'],
  playNext: ['次に再生', 'Play Next'], playLast: ['最後に再生', 'Play Last'], addLib: ['ライブラリに追加', 'Add to Library'],
  rmLib: ['ライブラリから削除', 'Remove from Library'], addFav: ['お気に入りに追加', 'Favorite'], rmFav: ['お気に入りから削除', 'Unfavorite'],
  addPl: ['プレイリストに追加…', 'Add to Playlist…'], rmPl: ['プレイリストから削除', 'Remove from Playlist'],
  rename: ['名前を変更', 'Rename'], del: ['削除', 'Delete'], pin: ['サイドバーにピン留め', 'Pin to Sidebar'], unpin: ['ピンを外す', 'Unpin'],
  toFolder: ['フォルダへ移動…', 'Move to Folder…'], out: ['フォルダから出す', 'Remove from Folder'],
  cancel: ['キャンセル', 'Cancel'], plName: ['プレイリスト名', 'Playlist name'], fName: ['フォルダ名', 'Folder name'],
  urlPh: ['https://…/song.mp3', 'https://…/song.mp3'], titlePh: ['タイトル', 'Title'], yourName: ['表示名', 'Display name'],
  items: ['曲', 'items'], pls: ['プレイリスト', 'Playlists'], added: ['追加しました', 'Added'], lyrics: ['歌詞は利用できません', 'Lyrics not available'],
  queue: ['再生待ち', 'Up Next'], preview: ['30秒プレビュー', '30-sec preview'], full: ['フル再生', 'Full track'], local: ['端末内', 'On device'],
  unsupported: ['この曲は再生できませんでした', 'Could not play this track'], song: ['曲', 'Song'], album: ['アルバム', 'Album'],
  preparing: ['ステーションを準備中…', 'Preparing station…'], notFav: ['お気に入りの曲はまだありません', 'No favorites yet'], empPl: ['プレイリストは空です', 'This playlist is empty'],
  noPl: ['プレイリストがありません', 'No playlists'], songsN: ['曲', 'songs'], playlist: ['プレイリスト', 'Playlist'], folder: ['フォルダ', 'Folder'],
};
const t = k => (T[k] || [k, k])[ja ? 0 : 1];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* CSSのurl("...")用: 引用符・バックスラッシュ・改行をエスケープ(属性に入れる場合は esc() と組み合わせる) */
const cssUrl = u => `url("${String(u).replace(/[\\"\n\r]/g, c => '\\' + (c === '\n' || c === '\r' ? 'a ' : c))}")`;
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fmt = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const uid = p => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const LS = { get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ============ 状態 ============ */
const S = {
  mode: LS.get('mode', 'sidebar'), tab: 'home', route: 'home', stack: [], lists: {},
  src: LS.get('src', 'youtube'), on: LS.get('src', 'youtube') === 'lib' ? 'youtube' : LS.get('src', 'youtube'),
  q: '', sb: innerWidth > 1000, col: LS.get('col', {}), edit: false, tok: 0, lk: 0, sleepMode: 0,
};
let playlists = LS.get('pl', []);
let favs = new Set(LS.get('fav', []));
let recent = LS.get('recent', []);
let cnt = LS.get('cnt', {});
let shist = LS.get('shist', []);
const topTracks = n => Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([id]) => { const m = recent.find(r => r.id === id); return m ? unslim(m) : lib.get(id); }).filter(Boolean).slice(0, n);
let pins = LS.get('pins', []);
let uname = LS.get('name', '');
const lib = new Map();
const saveAll = () => { LS.set('pl', playlists); LS.set('fav', [...favs]); LS.set('recent', recent); LS.set('pins', pins); LS.set('col', S.col); };

/* ============ IndexedDB ============ */
const idb = {
  db: null,
  init() { return new Promise(res => { try { const r = indexedDB.open('music-pwa', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { keyPath: 'id' }); r.onsuccess = () => { this.db = r.result; res(); }; r.onerror = () => res(); } catch { res(); } }); },
  all() { return new Promise(res => { if (!this.db) return res([]); const q = this.db.transaction('songs').objectStore('songs').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); },
  put(v) { return new Promise(res => { if (!this.db) return res(); try { const q = this.db.transaction('songs', 'readwrite').objectStore('songs').put(v); q.onsuccess = q.onerror = () => res(); } catch { res(); } }); },
  del(id) { return new Promise(res => { if (!this.db) return res(); const q = this.db.transaction('songs', 'readwrite').objectStore('songs').delete(id); q.onsuccess = q.onerror = () => res(); }); },
};

/* ============ トラック補助 ============ */
const urlCache = new Map();
const blobUrl = (id, k, b) => { const key = id + k; if (!urlCache.has(key)) urlCache.set(key, URL.createObjectURL(b)); return urlCache.get(key); };
const dropUrls = id => { for (const k of [id + 's', id + 'a']) { const u = urlCache.get(k); if (u) { URL.revokeObjectURL(u); urlCache.delete(k); } } };
const artUrl = tr => !tr || !tr.art ? null : (tr.art instanceof Blob ? blobUrl(tr.id, 'a', tr.art) : tr.art);
const audioUrl = tr => tr.blob ? blobUrl(tr.id, 's', tr.blob) : tr.url;
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const cov = (tr, cls = '') => {
  const u = artUrl(tr);
  return u ? `<div class="cov ${cls}" style="background-image:${esc(cssUrl(u))}"></div>`
    : `<div class="cov ${cls} gen" style="--h:${hue((tr && (tr.album || tr.title)) || 'x')}">${ic('note')}</div>`;
};
const slim = tr => tr.blob ? { id: tr.id, local: 1 } : { id: tr.id, title: tr.title, artist: tr.artist, album: tr.album, art: typeof tr.art === 'string' ? tr.art : null, url: tr.url, src: tr.src, dur: tr.dur, cid: tr.cid, yt: tr.yt };
const unslim = m => m.local ? lib.get(m.id) : m;
const fromIt = r => ({ id: 'it' + r.trackId, title: r.trackName, artist: r.artistName, album: r.collectionName || '', dur: 0, url: r.previewUrl, art: (r.artworkUrl100 || '').replace('100x100', '600x600') || null, src: 'itunes', cid: r.collectionId });

/* --- YouTube (Piped / Invidious) --- */
const PIPED = ['https://pipedapi.kavin.rocks', 'https://pipedapi.adminforge.de', 'https://api.piped.private.coffee', 'https://pipedapi.leptons.xyz', 'https://pipedapi.nosebs.ru'];
const INV = ['https://yewtu.be', 'https://inv.nadeko.net', 'https://invidious.nerdvpn.de', 'https://invidious.privacyredirect.com'];
let ytInst = null;
async function ytInstances() {
  if (ytInst) return ytInst;
  const c = LS.get('ytinst', null);
  if (c && Date.now() - c.t < 3600e3 && c.piped && c.piped.length) return ytInst = c;
  let piped = [], inv = [];
  try { const j = await (await fetch('https://piped-instances.kavin.rocks/', { signal: AbortSignal.timeout(6000) })).json(); piped = j.filter(x => x && x.api_url).sort((a, b) => (b.up_to_date === true) - (a.up_to_date === true)).map(x => x.api_url.replace(/\/$/, '')); } catch {}
  try { const j = await (await fetch('https://api.invidious.io/instances.json?sort_by=health', { signal: AbortSignal.timeout(6000) })).json(); inv = j.filter(([, v]) => v && v.api && v.type === 'https' && v.uri).map(([, v]) => v.uri.replace(/\/$/, '')); } catch {}
  const ok = piped.length || inv.length;
  ytInst = { t: Date.now(), piped: [...new Set([...piped, ...PIPED])].slice(0, 12), inv: [...new Set([...inv, ...INV])].slice(0, 10) };
  if (ok) LS.set('ytinst', ytInst);
  return ytInst;
}
const anyOf = (urls, parse) => Promise.any(urls.map(async u => { try { const r = await fetch(u, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('HTTP ' + r.status); const v = parse(await r.json(), u); dlog('NET', 'OK', u); return v; } catch (e) { dlog('ERR', 'NET', u.split('?')[0], e.message || e); throw e; } }));
const ytTrack = (id, title, artist, dur) => ({ id: 'yt' + id, yt: id, title, artist: (artist || 'YouTube').replace(/ - Topic$/, ''), album: 'YouTube', dur: dur || 0, url: null, art: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, src: 'youtube' });
const ytKey = () => (LS.get('ytkey', '') || '').trim();
const isoDur = s => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || ''); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
async function ytApiSearch(q, key) {
  const r = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=25&q=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`);
  if (!r.ok) throw new Error('api ' + r.status);
  const items = ((await r.json()).items || []).filter(i => i.id && i.id.videoId); if (!items.length) throw 0;
  let dur = {};
  try { const d = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${items.map(i => i.id.videoId).join(',')}&key=${encodeURIComponent(key)}`)).json(); (d.items || []).forEach(v => dur[v.id] = isoDur(v.contentDetails && v.contentDetails.duration)); } catch {}
  const dec = s => { const e = document.createElement('textarea'); e.innerHTML = s || ''; return e.value; };
  return items.map(i => ytTrack(i.id.videoId, dec(i.snippet.title), dec(i.snippet.channelTitle), dur[i.id.videoId] || 0));
}
async function ytSearch(q) {
  const key = ytKey();
  if (key) { try { return await ytApiSearch(q, key); } catch { toast(ja ? 'YouTube APIで検索できなかったため、公開サーバーで検索します' : 'YouTube API failed; using public servers', 3000); } }
  const I = await ytInstances();
  const enc = encodeURIComponent(q);
  const run = async f => anyOf(I.piped.map(b => `${b}/search?q=${enc}&filter=${f}`), j => { const l = (j.items || []).filter(i => i.url && /watch\?v=/.test(i.url)); if (!l.length) throw 0; return l.map(i => ytTrack(i.url.split('v=')[1].split('&')[0], i.title, i.uploaderName, i.duration)); });
  try { return await run('music_songs'); } catch {}
  try { return await run('videos'); } catch {}
  return anyOf(I.inv.map(b => `${b}/api/v1/search?q=${enc}&type=video`), j => { if (!j.length) throw 0; return j.map(v => ytTrack(v.videoId, v.title, v.author, v.lengthSeconds)); });
}
const ytCache = {};
async function ytStream(id, invOnly) {
  if (ytCache[id] && !invOnly) return ytCache[id];
  let u; const I = await ytInstances();
  try {
    if (invOnly) throw 0;
    u = await anyOf(I.piped.map(b => `${b}/streams/${id}`), j => {
      const a = (j.audioStreams || []).filter(s => /mp4|aac|m4a/i.test(s.mimeType || '')).sort((x, y) => y.bitrate - x.bitrate)[0]; if (!a) throw 0;
      const x = new URL(a.url);
      if (j.proxyUrl) { const p = new URL(j.proxyUrl); x.searchParams.set('host', x.hostname); x.protocol = p.protocol; x.hostname = p.hostname; x.port = p.port; }
      return x.href;
    });
  } catch { u = await anyOf(I.inv.map(b => `${b}/api/v1/videos/${id}?local=true`), (j, base) => { const a = (j.adaptiveFormats || []).filter(f => /audio\/mp4/.test(f.type || '')).sort((x, y) => (+y.bitrate) - (+x.bitrate))[0]; if (!a) throw 0; return a.url.startsWith('http') ? a.url : base + a.url; }); }
  return ytCache[id] = u;
}
const AUD = 'https://api.audius.co/v1';
const APP = 'ipad_music_pwa';
const fromAu = r => ({ id: 'au' + r.id, title: r.title, artist: r.user && r.user.name || '', album: r.genre || '', dur: r.duration || 0, url: `${AUD}/tracks/${r.id}/stream?app_name=${APP}`, art: r.artwork && (r.artwork['480x480'] || r.artwork['1000x1000'] || r.artwork['150x150']) || null, src: 'audius' });
const resolve = tr => lib.get(tr.id) || tr;

async function addToLib(tr, quiet) {
  if (lib.has(tr.id)) return;
  tr.added = Date.now(); lib.set(tr.id, tr);
  await idb.put(tr);
  if (!quiet) toast(t('added'));
}
async function removeFromLib(id) {
  lib.delete(id); await idb.del(id); favs.delete(id); dropUrls(id);
  playlists.forEach(p => p.songs && (p.songs = p.songs.filter(x => x !== id)));
  recent = recent.filter(m => m.id !== id); saveAll();
}

/* ============ 外部サービス ============ */
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = 'cb' + Math.random().toString(36).slice(2), s = document.createElement('script');
    window[cb] = d => { res(d); s.remove(); delete window[cb]; };
    s.onerror = () => { s.remove(); rej(new Error('jsonp')); };
    s.src = url + '&callback=' + cb; document.body.append(s);
    setTimeout(() => rej(new Error('timeout')), 12000);
  });
}
async function itunes(path) {
  const url = 'https://itunes.apple.com/' + path + (path.includes('?') ? '&' : '?') + 'country=' + (ja ? 'jp' : 'us') + (ja ? '&lang=ja_jp' : '');
  try { const r = await fetch(url); if (!r.ok) throw 0; return await r.json(); } catch { return jsonp(url); }
}
const itSongs = async (term, n = 25) => (await itunes(`search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${n}`)).results.filter(r => r.previewUrl).map(fromIt);
const itAlbums = async (term, n = 12) => (await itunes(`search?term=${encodeURIComponent(term)}&media=music&entity=album&limit=${n}`)).results;
async function auFetch(path) {
  const r = await fetch(`${AUD}${path}${path.includes('?') ? '&' : '?'}app_name=${APP}`); if (!r.ok) throw 0; return (await r.json()).data || [];
}
async function getJSON(url) { try { const r = await fetch(url); if (!r.ok) throw 0; return await r.json(); } catch { return jsonp(url); } }
const strip = h => String(h || '').replace(/<[^>]*>/g, '').trim();
const parseLen = s => { if (!s) return 0; s = String(s); return s.includes(':') ? s.split(':').map(Number).reduce((a, x) => a * 60 + x, 0) : (+s || 0); };
const iaSearch = async q => (await getJSON(`https://archive.org/advancedsearch.php?q=${encodeURIComponent('(' + q + ') AND mediatype:audio')}&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&sort%5B%5D=downloads+desc&rows=30&output=json`)).response.docs;
async function iaItem(id) {
  const m = await getJSON(`https://archive.org/metadata/${encodeURIComponent(id)}`), md = m.metadata || {};
  const seen = new Set(), out = [];
  for (const f of (m.files || [])) {
    if (!/\.(mp3|m4a)$/i.test(f.name) || /_sample|_spectrogram/i.test(f.name)) continue;
    const title = f.title || f.name.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), key = title.toLowerCase();
    if (seen.has(key)) continue; seen.add(key);
    out.push({ id: 'ia' + id + '/' + f.name, title, artist: f.creator || [].concat(md.creator || '').join(', ') || 'Internet Archive', album: md.title || id, dur: parseLen(f.length), url: `https://archive.org/download/${encodeURIComponent(id)}/${f.name.split('/').map(encodeURIComponent).join('/')}`, art: `https://archive.org/services/img/${encodeURIComponent(id)}`, src: 'archive', _n: f.name });
  }
  out.sort((a, b) => a._n.localeCompare(b._n, undefined, { numeric: true }));
  return { md, tracks: out };
}
async function wcSearch(q) {
  const d = await getJSON(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent('filetype:audio ' + q)}&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url%7Cmime%7Cextmetadata&iiextmetadatafilter=Artist%7CObjectName&format=json&origin=*`);
  const pages = Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index);
  const list = pages.map(p => {
    const ii = p.imageinfo && p.imageinfo[0]; if (!ii || !/audio|ogg/.test(ii.mime || '')) return null;
    const em = ii.extmetadata || {};
    return { id: 'wc' + p.pageid, title: strip(em.ObjectName && em.ObjectName.value) || p.title.replace(/^File:/, '').replace(/\.[^.]+$/, ''), artist: strip(em.Artist && em.Artist.value) || 'Wikimedia Commons', album: 'Wikimedia Commons', dur: 0, url: ii.url, art: null, src: 'commons', _ok: /mpeg|mp4|mp3|wav/.test(ii.mime) };
  }).filter(Boolean);
  return list.filter(x => x._ok).concat(list.filter(x => !x._ok));
}
const jamKey = () => LS.get('jamendo', '');
async function jamSearch(q) {
  const d = await getJSON(`https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(jamKey())}&format=json&limit=30&audioformat=mp32&imagesize=400&search=${encodeURIComponent(q)}`);
  if (d.headers && d.headers.status === 'failed') throw 0;
  return (d.results || []).map(r => ({ id: 'jm' + r.id, title: r.name, artist: r.artist_name, album: r.album_name || '', dur: r.duration || 0, url: r.audio, art: r.image || null, src: 'jamendo' }));
}
const auSearch = async (q, n = 25) => (await auFetch(`/tracks/search?query=${encodeURIComponent(q)}&limit=${n}`)).map(fromAu);
const auTrending = async n => (await auFetch(`/tracks/trending?limit=${n}`)).map(fromAu);

/* ============ ID3 ============ */
function decText(b) {
  if (!b.length) return '';
  const enc = b[0], body = b.subarray(1);
  let label = enc === 0 ? 'windows-1252' : enc === 1 ? 'utf-16le' : enc === 2 ? 'utf-16be' : 'utf-8';
  if (enc === 1 && body[0] === 0xFE && body[1] === 0xFF) label = 'utf-16be';
  try { return new TextDecoder(label).decode(body).replace(/\0+/g, '').replace(/^\uFEFF/, '').trim(); } catch { return ''; }
}
async function readTags(file) {
  const out = {};
  try {
    const buf = await file.slice(0, Math.min(file.size, 4e6)).arrayBuffer();
    const u8 = new Uint8Array(buf), d = new DataView(buf);
    if (String.fromCharCode(u8[0], u8[1], u8[2]) !== 'ID3') return out;
    const ver = u8[3], size = ((u8[6] & 127) << 21) | ((u8[7] & 127) << 14) | ((u8[8] & 127) << 7) | (u8[9] & 127);
    let p = 10; const end = Math.min(10 + size, buf.byteLength);
    while (p + 10 < end) {
      const id = String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3]);
      if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const fs = ver === 4 ? ((u8[p + 4] & 127) << 21) | ((u8[p + 5] & 127) << 14) | ((u8[p + 6] & 127) << 7) | (u8[p + 7] & 127) : d.getUint32(p + 4);
      if (fs <= 0 || p + 10 + fs > buf.byteLength) break;
      const body = u8.subarray(p + 10, p + 10 + fs);
      if (id === 'TIT2') out.title = decText(body);
      else if (id === 'TPE1') out.artist = decText(body);
      else if (id === 'TALB') out.album = decText(body);
      else if (id === 'APIC') {
        const enc = body[0]; let i = 1, mime = '';
        while (i < body.length && body[i] !== 0) mime += String.fromCharCode(body[i++]);
        i += 2;
        if (enc === 1 || enc === 2) { while (i + 1 < body.length && !(body[i] === 0 && body[i + 1] === 0)) i += 2; i += 2; }
        else { while (i < body.length && body[i] !== 0) i++; i++; }
        if (i < body.length) out.art = new Blob([body.slice(i)], { type: /^image\//.test(mime) ? mime : 'image/jpeg' });
      }
      p += 10 + fs;
    }
  } catch {}
  return out;
}
function probeDuration(blob) {
  return new Promise(res => {
    const a = new Audio(), u = URL.createObjectURL(blob);
    const fin = v => { URL.revokeObjectURL(u); res(v); };
    a.preload = 'metadata'; a.onloadedmetadata = () => fin(isFinite(a.duration) ? a.duration : 0); a.onerror = () => fin(0);
    setTimeout(() => fin(0), 6000); a.src = u;
  });
}
async function importFiles(files) {
  const list = [...files].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|aac|flac|wav|ogg|opus)$/i.test(f.name));
  if (!list.length) return;
  let n = 0;
  for (const f of list) {
    toast(`${t('upload')} ${++n}/${list.length}`, 60000);
    const tags = await readTags(f);
    const tr = { id: uid('up'), title: tags.title || f.name.replace(/\.[^.]+$/, ''), artist: tags.artist || (ja ? '不明なアーティスト' : 'Unknown Artist'), album: tags.album || (ja ? '不明なアルバム' : 'Unknown Album'), dur: await probeDuration(f), blob: f, art: tags.art || null, src: 'upload' };
    await addToLib(tr, true);
  }
  toast(`${list.length} ${t('items')} ${t('added')}`); render();
}

/* ============ プレイヤー ============ */
const au = $('#au');
const P = { q: [], i: -1, shuffle: false, repeat: 0, hist: [] };
const cur = () => P.q[P.i];
function play(list, i) { P.q = list.slice(); P.i = i; P.hist = []; load(); }
function load() {
  const tr = cur(); if (!tr) return;
  if (tr.src === 'youtube' && !tr.blob && !tr._noembed) { au.pause(); ytPlay(tr); }
  else if (tr.src === 'youtube' && !tr.blob) {
    ytOff(); au.pause(); au.removeAttribute('src'); const id = tr.id; toast(ja ? 'YouTubeから読み込み中…' : 'Loading from YouTube…', 6000);
    ytStream(tr.yt).then(u => { if (cur() && cur().id === id) { au.src = u; au.play().catch(() => {}); } }).catch(() => { if (cur() && cur().id === id) toast(ja ? 'YouTubeの音声を取得できませんでした(公開サーバーが混雑している可能性があります)' : 'Could not get YouTube audio (public servers may be busy)', 4000); });
  } else { ytOff(); au.src = audioUrl(tr); au.play().catch(() => {}); }
  recent = [slim(tr), ...recent.filter(m => m.id !== tr.id)].slice(0, 60); LS.set('recent', recent);
  cnt[tr.id] = (cnt[tr.id] || 0) + 1; LS.set('cnt', cnt);
  sess(tr); ui();
}
function toggle() {
  if (!cur()) return;
  if (!YTB.on && !au.getAttribute('src')) { load(); return; }
  au.paused ? au.play().catch(() => {}) : (au._userPaused = true, au.pause());
}
function next(auto) {
  if (!P.q.length) return;
  if (auto && P.repeat === 2) { au.currentTime = 0; au.play().catch(() => {}); return; }
  if (P.shuffle && P.q.length > 1) { P.hist.push(P.i); let j; do j = Math.random() * P.q.length | 0; while (j === P.i); P.i = j; }
  else if (P.i + 1 < P.q.length) { P.hist.push(P.i); P.i++; }
  else if (P.repeat === 1) { P.hist.push(P.i); P.i = 0; }
  else if (auto && P.auto && !P.fetching) { P.fetching = 1; const c = cur(); auSearch(c.artist, 12).then(l => { const have = new Set(P.q.map(x => x.id)); l = l.filter(x => !have.has(x.id)); if (l.length) { P.q.push(...l); P.hist.push(P.i); P.i++; load(); } else { wantPlay = false; au.pause(); ui(); } }).catch(() => { wantPlay = false; au.pause(); ui(); }).finally(() => P.fetching = 0); return; }
  else { wantPlay = false; au.pause(); au.currentTime = 0; ui(); return; }
  load();
}
function prev() {
  if (au.currentTime > 3 || (!P.hist.length && P.i <= 0)) { au.currentTime = 0; return; }
  P.i = P.hist.length ? P.hist.pop() : P.i - 1; load();
}
let wantPlay = false;
const msState = s => { try { navigator.mediaSession.playbackState = s; } catch {} };
au.addEventListener('play', () => { wantPlay = true; au._userPaused = false; msState('playing'); document.body.classList.add('playing'); ui(); });
au.addEventListener('pause', () => { msState('paused'); document.body.classList.remove('playing'); ui(); });
au.addEventListener('timeupdate', () => { try { if (isFinite(au.duration) && navigator.mediaSession.setPositionState) navigator.mediaSession.setPositionState({ duration: au.duration, playbackRate: au.playbackRate || 1, position: Math.min(au.currentTime, au.duration) }); } catch {} });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wantPlay && au.paused && au.src && !au.ended && !au._userPaused) au.play().catch(() => {}); });
addEventListener('pageshow', () => { if (wantPlay && au.paused && !au._userPaused) au.play().catch(() => {}); });
au.addEventListener('ended', () => { if (S.sleepEnd) { S.sleepEnd = false; S.sleepMode = 0; wantPlay = false; au.pause(); ui(); return; } next(true); });
au.addEventListener('timeupdate', tick);
au.addEventListener('loadedmetadata', () => { const tr = cur(); if (tr && isFinite(au.duration) && !tr.dur) tr.dur = au.duration; tick(); });
au.addEventListener('error', () => {
  const c = cur(); dlog('ERR', 'audio error', au.error ? 'code=' + au.error.code + ' ' + (au.error.message || '') : '', c ? c.title : '', (au.getAttribute('src') || '').slice(0, 90));
  if (c && c.src === 'youtube' && !c.blob && !c._retry && au.getAttribute('src')) { c._retry = 1; delete ytCache[c.yt]; toast(ja ? '別のサーバーで再試行中…' : 'Retrying with another server…', 5000); ytStream(c.yt, true).then(u => { if (cur() === c) { au.src = u; au.play().catch(() => {}); } }).catch(() => toast(ja ? 'この動画は再生できません' : 'Cannot play this video', 3500)); return; }
  if (cur()) { toast(t('unsupported')); setTimeout(() => P.i + 1 < P.q.length && next(), 800); }
});

/* --- YouTube IFrame Player API --- */
const YTB = { on: false, p: null, ready: false, pending: null, st: -1, t: 0, d: 0, rate: 1, vol: 1, iv: 0, loading: false };
const ytEv = n => au.dispatchEvent(new Event(n));
function ytEnsure() {
  if (YTB.p || YTB.loading) return; YTB.loading = true; dlog('YT', 'init player; origin=' + location.origin + ' proto=' + location.protocol);
  let box = $('#ytp'); if (!box) { box = document.createElement('div'); box.id = 'ytp'; if (YTB.on) box.classList.add('on'); box.innerHTML = `<div class="ytbar"><span id="ytmsg"></span><button id="ytx" aria-label="Close">${ic('xmark')}</button></div><div class="ytf"><div id="ytpl"></div></div>`; document.body.appendChild(box); $('#ytx').onclick = () => { YTB.manual = 1; ytReveal(false); }; }
  const make = () => { YTB.p = new window.YT.Player('ytpl', { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', playerVars: { playsinline: 1, controls: 1, fs: 0, rel: 0, modestbranding: 1, origin: location.protocol.startsWith('http') ? location.origin : undefined }, events: {
    onReady: () => { dlog('YT', 'player ready'); YTB.ready = true; try { $('#ytmsg').dataset.r = 1; } catch {} if (YTB.pending) { const id = YTB.pending; YTB.pending = null; YTB.p.loadVideoById(id); } },
    onStateChange: e => { dlog('YT', 'state', e.data, ({ '-1': 'unstarted', 0: 'ended', 1: 'playing', 2: 'paused', 3: 'buffering', 5: 'cued' })[e.data]); ytState(e.data); },
    onAutoplayBlocked: () => ytReveal(true, ja ? '▶ をタップして再生を開始してください' : 'Tap ▶ to start playback'),
    onError: e => { dlog('ERR', 'YT error', e.data, ({ 2: 'invalid id', 5: 'html5 error', 100: 'not found/private', 101: 'embed disabled', 150: 'embed disabled', 153: 'missing referrer/config' })[e.data] || ''); const c = cur(); if (c && c.src === 'youtube') { c._noembed = 1; toast((ja ? '埋め込み再生できません(エラー ' : 'Embedding blocked (error ') + e.data + (ja ? ')。別の方法で再生します' : '). Trying another way'), 3500); ytOff(); load(); } } } }); };
  if (window.YT && window.YT.Player) make();
  else { window.onYouTubeIframeAPIReady = make; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { dlog('ERR', 'iframe_api script failed to load'); YTB.loading = false; toast(ja ? 'YouTubeプレイヤーを読み込めませんでした' : 'Could not load the YouTube player', 3000); }; document.head.appendChild(s); }
}
function ytReveal(on, msg) {
  const box = $('#ytp'); if (!box) return; box.classList.toggle('show', !!on);
  if (on && msg) $('#ytmsg').textContent = msg;
  YTB.shown = !!on;
}
function ytState(s) {
  const was = YTB.st; YTB.st = s;
  if (s === 1 && YTB.muted) { YTB.muted = 0; try { YTB.p.unMute(); YTB.p.setVolume(YTB.vol * 100); } catch {} }
  if (s === 1 && was !== 1) { ytEv('loadedmetadata'); ytEv('play'); }
  else if (s === 2 && was !== 2) ytEv('pause');
  else if (s === 0) { ytEv('pause'); ytEv('ended'); }
}
function ytOn() {
  if (YTB.on) return; YTB.on = true; $('#ytp')?.classList.add('on');
  const d = (k, desc) => Object.defineProperty(au, k, { configurable: true, ...desc });
  d('paused', { get: () => !(YTB.st === 1 || YTB.st === 3) });
  d('currentTime', { get: () => YTB.t, set: v => { try { YTB.p && YTB.p.seekTo(+v, true); YTB.t = +v; } catch {} } });
  d('duration', { get: () => YTB.d || NaN });
  d('playbackRate', { get: () => YTB.rate, set: v => { YTB.rate = +v; try { YTB.p && YTB.p.setPlaybackRate(+v); } catch {} } });
  d('volume', { get: () => YTB.vol, set: v => { YTB.vol = +v; try { YTB.p && YTB.p.setVolume(+v * 100); } catch {} } });
  d('play', { value: () => { try { YTB.p && YTB.p.playVideo(); } catch {} return Promise.resolve(); } });
  d('pause', { value: () => { try { YTB.p && YTB.p.pauseVideo(); } catch {} } });
  clearInterval(YTB.iv);
  YTB.iv = setInterval(() => { if (!YTB.ready || !YTB.p) return; try { YTB.t = YTB.p.getCurrentTime() || 0; const dd = YTB.p.getDuration() || 0; if (dd && dd !== YTB.d) { YTB.d = dd; ytEv('loadedmetadata'); const cc = cur(); if (cc && cc.yt && Math.abs((cc.dur || 0) - dd) > 1) cc.dur = dd; } if (YTB.st === 1) ytEv('timeupdate');
    const c = cur(), vd = YTB.p.getVideoData && YTB.p.getVideoData(), ad = !!(c && vd && vd.video_id && c.yt && vd.video_id !== c.yt);
    if (ad) {
      YTB.adN = (YTB.adN || 0) + 1;
      if (YTB.adN === 1) { dlog('YT', 'ad detected', vd.video_id); try { YTB.p.mute(); } catch {} }
      if (YTB.adN === 5 && !c._adTry) { c._adTry = 1; ytStream(c.yt).then(() => { if (cur() === c && YTB.on) { toast(ja ? '広告を検知したため、広告なしの音声で再生します' : 'Ad detected; switching to ad-free audio', 3000); c._noembed = 1; ytOff(); load(); } }).catch(() => { if (cur() === c) ytReveal(true, ja ? '広告です。「スキップ」が出たらタップしてください' : 'Ad playing. Tap Skip when it appears.'); }); }
    } else if (YTB.adN) { YTB.adN = 0; try { if (!YTB.muted) { YTB.p.unMute(); YTB.p.setVolume(YTB.vol * 100); } } catch {} }
    if (ad && YTB.shown) {}
    else if (!ad && YTB.shown && YTB.st === 1 && !YTB.manual) { YTB.okN = (YTB.okN || 0) + 1; if (YTB.okN > 6) { ytReveal(false); YTB.okN = 0; } } } catch {} }, 250);
}
function ytOff() {
  if (!YTB.on) return; YTB.on = false; clearInterval(YTB.iv);
  $('#ytp')?.classList.remove('on', 'show');
  try { YTB.p && YTB.p.stopVideo(); } catch {}
  ['paused', 'currentTime', 'duration', 'playbackRate', 'volume', 'play', 'pause'].forEach(k => { try { delete au[k]; } catch {} });
  YTB.st = -1; YTB.t = 0; YTB.d = 0; ytReveal(false);
}
function ytPlay(tr) {
  ytOn(); YTB.t = 0; YTB.d = tr.dur || 0; YTB.st = -1; YTB.manual = 0; YTB.okN = 0; ytEnsure();
  if (YTB.ready) { YTB.p.loadVideoById(tr.yt); try { YTB.p.setPlaybackRate(YTB.rate); } catch {} }
  else YTB.pending = tr.yt;
  ytEv('timeupdate');
  setTimeout(() => { if (cur() === tr && YTB.on && (YTB.st === -1 || YTB.st === 5) && !YTB.manual) { tr._noembed = 1; ytReveal(false); toast(ja ? '埋め込みプレーヤーが応答しないため別の方法で再生します' : 'Embedded player not responding; trying another way', 3500); ytOff(); load(); } }, 14000);
  setTimeout(() => { if (cur() === tr && YTB.on && YTB.ready && YTB.st !== 1 && YTB.st !== 3 && !YTB.manual) { dlog('YT', 'muted autoplay attempt'); try { YTB.p.mute(); YTB.p.playVideo(); YTB.muted = 1; } catch {} } }, 1200);
  setTimeout(() => { if (cur() === tr && YTB.on && YTB.st !== 1 && YTB.st !== 3 && !YTB.manual) ytReveal(true, ja ? '▶ をタップして再生を開始してください' : 'Tap ▶ to start playback'); }, 4500);
}
function sess(tr) {
  if (!('mediaSession' in navigator)) return;
  try {
    const u = artUrl(tr);
    navigator.mediaSession.metadata = new MediaMetadata({ title: tr.title, artist: tr.artist, album: tr.album || '', artwork: u ? [{ src: u, sizes: '512x512' }] : [] });
    const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch {} };
    h('play', () => { au.play().catch(() => {}); }); h('pause', () => { au._userPaused = true; au.pause(); }); h('stop', () => { au._userPaused = true; au.pause(); });
    h('seekbackward', e => { au.currentTime = Math.max(0, au.currentTime - (e.seekOffset || 10)); }); h('seekforward', e => { au.currentTime += e.seekOffset || 10; }); h('previoustrack', prev); h('nexttrack', () => next());
    h('seekto', e => { au.currentTime = e.seekTime; });
  } catch {}
}

/* ============ ミニプレイヤー / Now Playing ============ */
const mini = $('#mini'), np = $('#np');
mini.innerHTML = `
  <button class="ib hide-s" data-m="shuffle" aria-label="Shuffle">${ic('shuffle')}</button>
  <button class="ib" data-m="prev" aria-label="Previous">${ic('back')}</button>
  <button class="ib big" data-m="toggle" aria-label="Play"></button>
  <button class="ib" data-m="next" aria-label="Next">${ic('fwd')}</button>
  <button class="ib hide-s" data-m="repeat" aria-label="Repeat"></button>
  <div class="mi" data-m="open"></div>
  <button class="ib hide-s" data-m="more" aria-label="More">${ic('ellipsis')}</button>
  <button class="ib hide-s" data-m="lyrics" aria-label="Lyrics">${ic('qbub')}</button>
  <button class="ib" data-m="queue" aria-label="Queue">${ic('list')}</button>
  <div class="prog"><i></i></div>`;
np.innerHTML = `
  <div class="npbg"></div><div class="npgrab" data-n="close"></div>
  <div class="npbody"><div class="npstage"><div class="npart"></div><div class="nppanel"></div></div>
  <div class="npctl"><div class="npmodes"><button data-n="shuffle" aria-label="Shuffle">${ic('shuffle')}</button><button data-n="repeat" aria-label="Repeat"></button><button data-n="auto" aria-label="Autoplay">${ic('infinity')}</button><button data-n="xf" aria-label="Crossfade">${ic('xfade')}</button></div>
    <div class="nptitle"><div><b id="npt"></b><small id="npa" data-n="artist" style="cursor:pointer"></small></div>
      <button class="ib fav" data-n="fav" aria-label="Favorite">${ic('star')}</button><button class="ib" data-n="more" aria-label="More">${ic('ellipsis')}</button></div>
    <input type="range" id="seek" min="0" max="1000" value="0" style="margin-top:14px">
    <div class="times"><span id="tc">0:00</span><span id="npfmt"></span><span id="tr">-0:00</span></div>
    <div class="npbtns"><button class="ib sm" data-n="shuffle" aria-label="Shuffle">${ic('shuffle')}</button><button class="ib" data-n="prev" aria-label="Previous">${ic('back')}</button>
      <button class="ib big" data-n="toggle" aria-label="Play"></button><button class="ib" data-n="next" aria-label="Next">${ic('fwd')}</button><button class="ib sm" data-n="repeat" aria-label="Repeat"></button></div>
    <div class="vol">${ic('spk')}<input type="range" id="vol" min="0" max="1" step="0.01" value="1">${ic('spkw')}</div>
    <div class="npfoot"><button data-n="route" aria-label="AirPlay" class="rt"><i class="rti">${ic('airaudio')}</i><small id="npdev"></small></button><span class="fr2"><button data-n="lyrics" aria-label="Lyrics">${ic('qbub')}</button><button data-n="queue" aria-label="Queue">${ic('list')}</button></span></div>
  </div></div>`;
let seeking = false;
const seek = $('#seek'), vol = $('#vol');
const setP = (el, v) => el.style.setProperty('--p', v + '%');
seek.addEventListener('input', () => { seeking = true; setP(seek, seek.value / 10); $('#tc').textContent = fmt(seek.value / 1000 * au.duration); });
seek.addEventListener('change', () => { if (isFinite(au.duration)) au.currentTime = seek.value / 1000 * au.duration; seeking = false; });
vol.addEventListener('input', () => { au.volume = +vol.value; setP(vol, vol.value * 100); });
setP(vol, 100);

function tick() {
  lyricSync(); xfTick();
  preNext(); saveResume();
  const d = au.duration, c = au.currentTime;
  const p = isFinite(d) && d > 0 ? c / d : 0;
  mini.querySelector('.prog i').style.setProperty('--p', p * 100 + '%');
  if (!seeking) { seek.value = p * 1000; setP(seek, p * 100); $('#tc').textContent = fmt(c); $('#tr').textContent = '-' + fmt((isFinite(d) ? d : 0) - c); }
}
let preFor = null, preA = null, lastSave = 0;
function preNext() {
  const d = au.duration; if (!isFinite(d) || d - au.currentTime > 20 || P.shuffle) return;
  const n = P.q[P.i + 1]; if (!n || n.blob || n.src === 'youtube' || preFor === n.id) return;
  preFor = n.id; try { preA = new Audio(); preA.preload = 'auto'; preA.src = audioUrl(n); } catch {}
}
function saveResume() {
  const now = Date.now(); if (!ST.resume || now - lastSave < 4000 || !cur()) return; lastSave = now;
  try { LS.set('resume', { q: P.q.slice(0, 80).map(slim), i: Math.min(P.i, 79), t: au.currentTime }); } catch {}
}
function restoreResume() {
  const r = LS.get('resume', null); if (!r || !r.q) return;
  const q = []; let idx = -1;
  r.q.forEach((m, k) => { const x = unslim(m); if (x) { if (k === r.i) idx = q.length; q.push(x); } });
  if (!q.length || idx < 0) return;
  P.q = q; P.i = idx; const tr = cur();
  if (tr.src === 'youtube') { sess(tr); ui(); return; }
  au.src = audioUrl(tr); au.addEventListener('loadedmetadata', () => { try { au.currentTime = r.t || 0; } catch {} }, { once: true });
  sess(tr); ui();
}
function ui() {
  const tr = cur(), playing = !au.paused && !!tr;
  const pi = ic(playing ? 'pause' : 'play');
  $('[data-m=toggle]', mini).innerHTML = pi; $('[data-n=toggle]', np).innerHTML = pi;
  const rp = ic(P.repeat === 2 ? 'repeat1' : 'repeat');
  $('[data-m=repeat]', mini).innerHTML = rp;
  $$('[data-n=repeat]', np).forEach(b => b.innerHTML = rp);
  $$('[data-n=shuffle]', np).forEach(b => b.classList.toggle('on', P.shuffle));
  $$('[data-n=repeat]', np).forEach(b => b.classList.toggle('on', P.repeat > 0));
  $('.npmodes [data-n=auto]', np).classList.toggle('on', !!P.auto);
  $('.npmodes [data-n=xf]', np).classList.toggle('on', !!P.xf);
  devUI();
  [['shuffle', P.shuffle], ['repeat', P.repeat > 0]].forEach(([k, on]) => {
    const mb = $(`[data-m=${k}]`, mini);
    mb.classList.toggle('on', on); mb.classList.toggle('dim', !on);
  });
  $('.mi', mini).innerHTML = tr ? `${cov(tr)}<div class="mt"><b>${esc(tr.title)}</b><small>${esc(tr.artist)}</small></div>` : `<div class="mt"><b style="color:var(--fg2)">${t('nothing')}</b></div>`;
  if (tr) {
    $('#npt').textContent = tr.title; $('#npa').textContent = tr.artist;
    $('.npart', np).innerHTML = cov(tr, 'xl');
    const u = artUrl(tr), bg = $('.npbg', np);
    bg.classList.toggle('gen', !u); bg.style.setProperty('--h', hue(tr.album || tr.title)); bg.style.backgroundImage = u ? cssUrl(u) : '';
    $('#npfmt').textContent = tr.src === 'itunes' ? t('preview') : tr.src === 'upload' ? t('local') : t('full');
    const f = $('[data-n=fav]', np); f.innerHTML = ic(favs.has(tr.id) ? 'starfill' : 'star'); f.classList.toggle('on', favs.has(tr.id));
    f.style.color = favs.has(tr.id) ? '#ffd60a' : '';
  }
  $$('.tr[data-tid]').forEach(r => r.classList.toggle('now', !!tr && r.dataset.tid === tr.id));
  if (np.classList.contains('mode-queue')) npPanel('queue');
  if (np.classList.contains('mode-lyrics') && S.lyFor !== (tr && tr.id)) npPanel('lyrics');
}
function npPanel(mode) {
  const el = $('.nppanel', np), tr = cur();
  if (mode === 'lyrics') {
    S.lyFor = tr && tr.id; lyLines = null; lyIdx = -1; np.classList.remove('lyon');
    if (!tr) { el.innerHTML = `<div class="ly">${t('lyrics')}</div>`; return; }
    el.innerHTML = `<div class="ly">${ja ? '歌詞を検索中…' : 'Searching lyrics…'}</div>`;
    fetchLyrics(tr).then(L => {
      if (!cur() || cur().id !== tr.id || !np.classList.contains('mode-lyrics')) return;
      if (L && L.synced && tr.src !== 'itunes') { lyLines = L.synced; np.classList.add('lyon'); el.innerHTML = `<div class="lyw">${L.synced.map(l => `<div class="lyl" data-t="${l.t}">${esc(l.x) || '♪'}</div>`).join('')}</div>`; lyBuild(); }
      else if (L && (L.plain || L.synced)) { const txt = L.plain || L.synced.map(l => l.x).join('\n'); el.innerHTML = `<div class="lyw lyp">${esc(txt).replace(/\n/g, '<br>')}</div>`; }
      else el.innerHTML = `<div class="ly">${t('lyrics')}</div>`;
      lyricSync(true);
    });
  } else {
    const k = reg(P.q);
    el.innerHTML = `<h3><span>${t('queue')}</span><button class="pbtn" data-act="qclear">${ja ? '次の曲を消去' : 'Clear Next'}</button></h3><div class="tl">` + P.q.map((x, i) => rowHTML(x, i, k, { cur: i === P.i, noMore: 1, qrm: i !== P.i })).join('') + '</div>';
  }
}
function npMode(m) {
  const on = !np.classList.contains('mode-' + m);
  np.classList.remove('mode-lyrics', 'mode-queue');
  $$('.npfoot button', np).forEach(b => b.classList.remove('on'));
  const lyBtn = $('.npfoot [data-n=lyrics]', np);
  if (lyBtn) lyBtn.innerHTML = ic(on && m === 'lyrics' ? 'qbubfill' : 'qbub');
  if (on) { np.classList.add('mode-' + m); npPanel(m); $(`[data-n=${m}]`, np).classList.add('on'); }
}
function openNP(m) {
  if (!cur()) return;
  if (cur().src !== 'youtube' && YTB.shown) ytReveal(false);
  np.classList.add('open'); document.body.classList.add('np-open');
  $('#theme-color')?.setAttribute('content', '#10131c');
  if (m) { np.classList.remove('mode-lyrics', 'mode-queue'); npMode(m); }
}
function closeNP() {
  np.classList.remove('open'); document.body.classList.remove('np-open');
  $('#theme-color')?.setAttribute('content', effDark() ? '#000000' : '#ffffff');
}
let sy = null;
np.addEventListener('touchstart', e => { if (!e.target.closest('input,.nppanel')) sy = e.touches[0].clientY; }, { passive: true });
np.addEventListener('touchmove', e => { if (sy == null) return; const dy = e.touches[0].clientY - sy; if (dy > 0) { np.style.transition = 'none'; np.style.transform = `translateY(${dy}px) scale(${1 - dy / 3000})`; } }, { passive: true });
np.addEventListener('touchend', e => { if (sy == null) return; const dy = e.changedTouches[0].clientY - sy; sy = null; np.style.transition = ''; np.style.transform = ''; if (dy > 120) closeNP(); });

function ctl(k) {
  if (k === 'toggle') toggle(); else if (k === 'next') next(); else if (k === 'prev') prev();
  else if (k === 'shuffle') { P.shuffle = !P.shuffle; ui(); }
  else if (k === 'repeat') { P.repeat = (P.repeat + 1) % 3; ui(); }
  else if (k === 'auto') { P.auto = !P.auto; ST.auto = P.auto ? 1 : 0; LS.set('set', ST); ui(); toast(P.auto ? (ja ? '自動再生をオンにしました' : 'Autoplay on') : (ja ? '自動再生をオフにしました' : 'Autoplay off')); }
  else if (k === 'xf') { P.xf = !P.xf; au.volume = +vol.value; ui(); toast(P.xf ? (ja ? 'クロスフェード オン' : 'Crossfade on') : (ja ? 'クロスフェード オフ' : 'Crossfade off')); }
}
mini.addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return; const k = b.dataset.m;
  if (k === 'open') openNP(); else if (k === 'lyrics' || k === 'queue') openNP(k);
  else if (k === 'more') { if (cur()) { const r = b.getBoundingClientRect(); trackMenu(cur(), r.left, r.top - 8, null, true); } }
  else ctl(k);
});
np.addEventListener('click', e => {
  const ll = e.target.closest('.lyl'); if (ll) { au.currentTime = +ll.dataset.t; au.play().catch(() => {}); return; }
  const b = e.target.closest('[data-n]'); if (!b) return; const k = b.dataset.n;
  if (k === 'close') closeNP(); else if (k === 'lyrics' || k === 'queue') npMode(k);
  else if (k === 'fav') { const tr = cur(); if (tr) toggleFav(tr); }
  else if (k === 'more') { if (cur()) { const r = b.getBoundingClientRect(); trackMenu(cur(), r.right - 300, r.bottom + 6, null, true); } }
  else if (k === 'route') routePick();
  else if (k === 'artist') { const tr = cur(); if (tr && tr.artist) { closeNP(); go('iartist:' + tr.artist); } }
  else ctl(k);
});
async function toggleFav(tr) {
  tr = resolve(tr);
  if (favs.has(tr.id)) favs.delete(tr.id); else { await addToLib(tr, true); favs.add(tr.id); }
  saveAll(); ui(); if (S.route === 'fav') render();
}

/* ============ トースト / メニュー / ダイアログ ============ */
let tt;
function toast(msg, ms = 2200) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), ms); }
const menuEl = $('#menu');
const menuDur = ms => document.body.classList.contains('noanim') ? 1 : ms;
const menuStartScale = (w, h) => ({ x: Math.min(.5, 44 / (w || 1)), y: Math.min(.5, 44 / (h || 1)) });
function menuOpenAnim(w, h) {
  const el = menuEl, s = menuStartScale(w, h), d = menuDur(520);
  el.animate([
    { transform: `scale(${s.x},${s.y})`, opacity: 0, filter: 'blur(3px)', borderRadius: '24px' },
    { transform: `scale(${s.x * 1.12},${s.y * 1.16})`, opacity: 1, filter: 'blur(0px)', offset: .16 },
    { transform: 'scale(1,1)', borderRadius: '26px', offset: 1 },
  ], { duration: d, easing: 'cubic-bezier(.3,.85,.35,1.02)' });
  [...el.children].filter(c => !c.classList.contains('mhl') && !c.classList.contains('lg-lens-bg')).forEach((c, i) => c.animate([
    { opacity: 0, transform: 'translateY(-6px) scale(.97)', filter: 'blur(6px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0px)' },
  ], { duration: menuDur(260), delay: d === 1 ? 0 : 90 + i * 24, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
function menuSwapAnim() {
  [...menuEl.children].filter(c => !c.classList.contains('mhl') && !c.classList.contains('lg-lens-bg')).forEach((c, i) => c.animate([
    { opacity: 0, transform: 'translateX(14px)', filter: 'blur(4px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0px)' },
  ], { duration: menuDur(220), delay: menuDur(i * 16), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
function menu(x, y, items, keep) {
  const el = menuEl, wasOpen = el.classList.contains('show') && !el._closing;
  if (el._closing) { el.getAnimations({ subtree: true }).forEach(a => a.cancel()); el._closing = false; el.style.pointerEvents = ''; }
  if (!keep) el._stack = [];
  const bg = el.querySelector(':scope > .lg-lens-bg');
  el.innerHTML = '<div class="mhl" aria-hidden="true"></div>' + items.map((it, i) => {
    if (it === '-') return '<hr>';
    if (it.row) return `<div class="mrow">${it.row.map((o, j) => `<button role="menuitem" data-i="${i}" data-j="${j}" class="${o.on ? 'on' : ''}">${ic(o.icon)}<span>${esc(o.label)}</span></button>`).join('')}</div>`;
    return `<button role="menuitem" data-i="${i}" class="${it.danger ? 'dg' : ''}${it.dim ? ' dm' : ''}">${it.icon ? ic(it.icon) : '<span style="width:22px"></span>'}<span class="mtx">${esc(it.label)}${it.note ? `<small>${esc(it.note)}</small>` : ''}</span>${it.sub ? `<span class="mchev">${ic('chevr')}</span>` : ''}</button>`;
  }).join('');
  if (bg) el.prepend(bg);
  el._items = items; el._pos = [x, y];
  el.classList.add('show');
  const w = Math.min(312, el.offsetWidth || 260), h = el.offsetHeight;
  const L = Math.max(10, Math.min(x, innerWidth - w - 10));
  let Tp = y; if (Tp + h > innerHeight - 10) Tp = Math.max(10, y - h - 40);
  el.style.left = L + 'px'; el.style.top = Tp + 'px';
  el.style.setProperty('--ox', Math.max(0, Math.min(w, x - L)) + 'px');
  el.style.setProperty('--oy', Math.max(0, Math.min(h, y - Tp)) + 'px');
  if (!wasOpen) menuOpenAnim(w, h); else if (keep) menuSwapAnim();
}
function closeMenu() {
  const el = menuEl;
  if (!el.classList.contains('show') || el._closing) return;
  el._closing = true; el.style.pointerEvents = 'none';
  el.getAnimations({ subtree: true }).forEach(a => a.cancel());
  const s = menuStartScale(el.offsetWidth, el.offsetHeight);
  [...el.children].filter(c => !c.classList.contains('mhl') && !c.classList.contains('lg-lens-bg')).forEach(c => c.animate([{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }], { duration: menuDur(110), easing: 'ease-out', fill: 'forwards' }));
  const a = el.animate([
    { transform: 'scale(1,1)', opacity: 1, filter: 'blur(0px)' },
    { transform: `scale(${s.x},${s.y})`, opacity: 0, filter: 'blur(2px)' },
  ], { duration: menuDur(260), easing: 'cubic-bezier(.45,0,.85,.45)', fill: 'forwards' });
  a.onfinish = () => {
    el.getAnimations({ subtree: true }).forEach(x => x.cancel());
    el.classList.remove('show'); el.style.pointerEvents = ''; el._closing = false;
  };
}
menuEl.addEventListener('pointermove', e => {
  const b = e.target.closest('#menu > button');
  const hl = $('.mhl', menuEl);
  if (!hl) return;
  if (!b) { hl.style.opacity = '0'; return; }
  hl.style.opacity = '1';
  hl.style.height = b.offsetHeight + 'px';
  hl.style.transform = `translateY(${b.offsetTop}px)`;
});
menuEl.addEventListener('pointerleave', () => { const hl = $('.mhl', menuEl); if (hl) hl.style.opacity = '0'; });
menuEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  let it = menuEl._items[+b.dataset.i]; if (it.row) it = it.row[+b.dataset.j];
  if (it.back) { const p = (menuEl._stack || []).pop(); if (p) menu(p.pos[0], p.pos[1], p.items, true); return; }
  if (it.sub) { const st = menuEl._stack || []; st.push({ items: menuEl._items, pos: menuEl._pos }); menu(menuEl._pos[0], menuEl._pos[1], [{ label: it.label, icon: 'chevl', back: 1 }, '-', ...it.sub], true); menuEl._stack = st; return; }
  closeMenu(); it.act && it.act();
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu')) closeMenu(); }, true);

function ask(title, ph = '', val = '', ph2, allowEmpty = false) {
  return new Promise(res => {
    const m = $('#modal');
    m.innerHTML = `<div class="dlg glass"><h3>${esc(title)}</h3><input id="ask1" placeholder="${esc(ph)}" value="${esc(val)}">${ph2 !== undefined ? `<input id="ask2" placeholder="${esc(ph2)}">` : ''}<div class="btns"><button data-v="0">${t('cancel')}</button><button data-v="1" class="pri">OK</button></div></div>`;
    m.classList.add('show'); setTimeout(() => $('#ask1')?.focus(), 80);
    const done = ok => {
      m.classList.remove('show');
      m.onclick = null; m.onkeydown = null;
      const a = $('#ask1').value.trim(), b = $('#ask2') ? $('#ask2').value.trim() : '';
      if (!ok) return res(null);
      if (!allowEmpty && !a) return res(null);
      res(ph2 !== undefined ? [a, b] : a);
    };
    m.onclick = e => { const b = e.target.closest('button'); if (b) done(b.dataset.v === '1'); else if (e.target === m) done(false); };
    m.onkeydown = e => { if (e.key === 'Enter') done(true); else if (e.key === 'Escape') done(false); };
  });
}

/* ============ 共通UI部品 ============ */
const reg = list => { const k = 'l' + (++S.lk); S.lists[k] = list; return k; };
function rowHTML(tr, i, k, o = {}) {
  const sub = o.kind
    ? `${ja ? '曲' : 'Song'} · ${esc(tr.artist)}${tr.album && !o.noAlbum ? ' · ' + esc(tr.album) : ''}`
    : `${esc(tr.artist)}${tr.album && !o.noAlbum ? ' — ' + esc(tr.album) : ''}`;
  return `<div class="tr${o.cur ? ' now' : ''}" data-act="play" data-l="${k}" data-i="${i}" data-tid="${esc(tr.id)}">${o.num ? `<span class="tn">${i + 1}</span>` : cov(tr, 'sm')}<div class="ti"><b>${esc(tr.title)}</b><small>${sub}</small></div><span class="td">${tr.dur ? fmt(tr.dur) : ''}</span>${o.qrm ? `<button class="ib" data-act="qrm" data-i="${i}" aria-label="Remove">${ic('xmark')}</button>` : o.noMore ? '' : `<button class="ib" data-act="more" data-l="${k}" data-i="${i}" aria-label="More">${ic('ellipsis')}</button>`}</div>`;
}
function rows(list, o = {}) {
  const k = reg(list), c = cur();
  return `<div class="tl${o.cls ? ' ' + o.cls : ''}">${list.map((tr, i) => rowHTML(tr, i, k, { ...o, cur: c && c.id === tr.id })).join('')}</div>`;
}
const head = (title, right = '', back) => `<header class="ph"><div class="ph-l">${back ? `<button class="ib backb" data-act="back" aria-label="Back">${ic('chevl')}</button>` : ''}<h1>${esc(title)}</h1></div><div class="pha">${right}<button class="pav" data-act="account" aria-label="Account">${ic('person')}</button></div></header>`;
const spinner = `<div class="ctr"><svg class="ios-spin" viewBox="0 0 40 40" aria-label="Loading">${[...Array(8)].map((_, i) => `<rect x="18" y="2.500" width="4" height="10" rx="2" transform="rotate(${i * 45} 20 20)" opacity="${(.18 + i * .115).toFixed(2)}"/>`).join('')}</svg></div>`;
const tile = (img, title, sub, attrs, tr) => `<div class="tile" ${attrs}>${img ? `<div class="cov" style="background-image:${esc(cssUrl(img))}"></div>` : cov(tr)}<b>${esc(title)}</b><small>${esc(sub || '')}</small></div>`;
const albumTile = r => tile((r.artworkUrl100 || '').replace('100x100', '400x400'), r.collectionName, r.artistName, `data-act="go" data-r="ialbum:${r.collectionId}"`);
const emptyHTML = (icon, msg) => `<div class="empty">${ic(icon)}${msg}</div>`;
function openTrackMenu(el, x, y) {
  const k = el.dataset.l, i = +el.dataset.i; const list = S.lists[k]; if (!list) return;
  trackMenu(list[i], x, y, list);
}
async function saveOffline(r) {
  toast(ja ? '保存中…' : 'Saving…', 20000);
  try {
    const res = await fetch(audioUrl(r)); if (!res.ok) throw 0;
    const blob = await res.blob(); if (!blob.size) throw 0;
    const o = { ...r, blob, dl: 1, added: r.added || Date.now() };
    if (typeof r.art === 'string' && r.art.startsWith('http')) { try { const ar = await fetch(r.art); if (ar.ok) o.art = await ar.blob(); } catch {} }
    lib.set(o.id, o); await idb.put(o); toast(ja ? 'オフライン用に保存しました' : 'Saved for offline'); render();
  } catch { toast(ja ? 'この曲は保存できません(配信元が許可していません)' : 'This track cannot be saved (blocked by source)', 3500); }
}
function songInfo(r) {
  const m = $('#modal'), f = (l, v) => v ? `<div class="srw"><span>${l}</span><em>${esc(String(v))}</em></div>` : '';
  const SRC = { itunes: 'iTunes (30s)', youtube: 'YouTube', audius: 'Audius', upload: ja ? '端末' : 'This device', archive: 'Internet Archive', commons: 'Wikimedia Commons', jamendo: 'Jamendo', url: 'URL' };
  m.innerHTML = `<div class="dlg glass info"><div class="ihead">${cov(r, 'sm')}<div><b>${esc(r.title)}</b><small>${esc(r.artist)}</small></div></div><div class="sgp">${f(ja ? 'アルバム' : 'Album', r.album)}${f(ja ? '長さ' : 'Duration', r.dur ? fmt(r.dur) : '')}${f(ja ? '配信元' : 'Source', SRC[r.src] || r.src)}${f(ja ? '再生回数' : 'Plays', cnt[r.id] || 0)}${f(ja ? '保存' : 'Storage', r.blob ? (ja ? 'この端末(' + (r.blob.size / 1048576).toFixed(1) + ' MB)' : 'On device (' + (r.blob.size / 1048576).toFixed(1) + ' MB)') : (ja ? 'ストリーミング' : 'Streaming'))}${f(ja ? '形式' : 'Format', r.blob ? r.blob.type : '')}</div><div class="btns"><button data-v="1" class="pri">${t('done')}</button></div></div>`;
  m.classList.add('show'); m.onclick = e => { if (e.target === m || e.target.closest('button')) m.classList.remove('show'); };
}
function playerMenu(tr, x, y) {
  const r = resolve(tr), inl = lib.has(r.id), isFav = favs.has(r.id);
  const pls = playlists.filter(p => !p.folder).map(p => ({ label: p.name, icon: 'plnote', act: async () => { await addToLib(r, true); p.songs = p.songs || []; if (!p.songs.includes(r.id)) p.songs.push(r.id); saveAll(); toast(t('added')); } })).concat([{ label: t('newPl'), icon: 'plus', act: async () => { const n = await ask(t('newPl'), t('plName')); if (n) { await addToLib(r, true); playlists.push({ id: uid('pl'), name: n, songs: [r.id] }); saveAll(); renderSidebar(); toast(t('added')); } } }]);
  const items = [
    { row: [
      { label: isFav ? (ja ? 'お気に入り解除' : 'Unfavorite') : (ja ? 'お気に入り' : 'Favorite'), icon: isFav ? 'starfill' : 'star', on: isFav, act: () => toggleFav(r) },
      { label: ja ? '共有' : 'Share', icon: 'share', act: () => doShare(r.title, r.title + ' - ' + r.artist, shareUrl(r)) },
    ] },
    '-',
    { label: ja ? '次に再生' : 'Play Next', icon: 'playnext', act: () => { P.q.splice(P.i + 1, 0, r); toast(t('added')); } },
    { label: ja ? 'プレイリストに追加' : 'Add to Playlist', icon: 'pladd', sub: pls },
    '-',
  ];
  if (r.cid || r.album) items.push({ label: ja ? 'アルバムへ移動' : 'Go to Album', note: r.album || '', icon: 'albsq', act: () => { if (r.cid) { closeNP(); go('ialbum:' + r.cid); } else { closeNP(); S.q = r.album || ''; go('search'); } } });
  items.push({ label: ja ? 'アーティストへ移動' : 'Go to Artist', note: r.artist || '', icon: 'mic', act: () => { closeNP(); go('iartist:' + r.artist); } });
  items.push({ label: ja ? '歌詞をすべて表示' : 'View Full Lyrics', icon: 'qbub', act: () => { openNP('lyrics'); } });
  items.push(lyricOffsetItem(r));
  items.push('-', { label: ja ? 'おすすめを減らす' : 'Suggest Less Like This', icon: 'thumbd', act: () => { const d = LS.get('dis', []); if (!d.includes(r.id)) d.push(r.id); LS.set('dis', d); toast(ja ? 'おすすめを減らします' : 'Got it — fewer suggestions like this'); } });
  items.push('-');
  items.push({ label: ja ? 'ダウンロードしたものを削除' : 'Remove Download', icon: 'xcirc', dim: !(r.blob && r.dl), act: async () => { if (!(r.blob && r.dl)) return toast(ja ? 'ダウンロードされていません' : 'Not downloaded'); const o = { ...r }; delete o.blob; delete o.dl; dropUrls(o.id); lib.set(o.id, o); await idb.put(o); toast(ja ? 'ダウンロードを削除しました' : 'Download removed'); render(); } });
  items.push(inl ? { label: ja ? 'ライブラリから削除' : 'Remove from Library', icon: 'trash', danger: true, act: async () => { await removeFromLib(r.id); render(); } } : { label: t('addLib'), icon: 'plus', act: () => addToLib(r) });
  const more = [{ label: ja ? '最後に再生' : 'Play Last', icon: 'playlast', act: () => { P.q.push(r); toast(t('added')); } }];
  if (!r.blob && r.src !== 'youtube') more.push({ label: ja ? 'オフライン用に保存' : 'Save for Offline', icon: 'download', act: () => saveOffline(r) });
  more.push({ label: ja ? '情報を見る' : 'Get Info', icon: 'infoc', act: () => songInfo(r) }, '-', { label: ja ? '自動再生' + (P.auto ? '：オン' : '：オフ') : 'Autoplay' + (P.auto ? ': On' : ': Off'), icon: 'infinity', act: () => ctl('auto') }, speedItem(), sleepItem(), glassItem(), settingsItem());
  items.push('-', { label: ja ? 'その他の操作' : 'More', icon: 'ellipsis', sub: more });
  menu(x, y, items);
}
function trackMenu(tr, x, y, list, fromPlayer) {
  if (fromPlayer) return playerMenu(tr, x, y);
  const r = resolve(tr), inl = lib.has(r.id), isFav = favs.has(r.id);
  const items = [
    { row: [
      { label: isFav ? (ja ? 'お気に入り解除' : 'Unfavorite') : (ja ? 'お気に入り' : 'Favorite'), icon: isFav ? 'starfill' : 'star', on: isFav, act: () => toggleFav(r) },
      { label: ja ? '共有' : 'Share', icon: 'share', act: () => doShare(r.title, r.title + ' - ' + r.artist, shareUrl(r)) },
    ] },
    '-',
    { label: t('playNext'), icon: 'playnext', act: () => { P.q.splice(P.i + 1, 0, r); if (P.i < 0) { P.i = 0; load(); } toast(t('added')); } },
    { label: t('playLast'), icon: 'playlast', act: () => { P.q.push(r); if (P.i < 0) { P.i = 0; load(); } toast(t('added')); } },
    { label: t('addPl'), icon: 'pladd', sub: playlists.filter(p => !p.folder).map(p => ({ label: p.name, icon: 'plnote', act: async () => { await addToLib(r, true); p.songs = p.songs || []; if (!p.songs.includes(r.id)) p.songs.push(r.id); saveAll(); toast(t('added')); } })).concat([{ label: t('newPl'), icon: 'plus', act: async () => { const n = await ask(t('newPl'), t('plName')); if (n) { await addToLib(r, true); playlists.push({ id: uid('pl'), name: n, songs: [r.id] }); saveAll(); renderSidebar(); toast(t('added')); } } }]) },
    '-',
    { label: ja ? 'アーティストに移動' : 'Go to Artist', icon: 'person2', act: () => { go('iartist:' + r.artist); } },
  ];
  if (r.cid) items.push({ label: ja ? 'アルバムに移動' : 'Go to Album', icon: 'albsq', act: () => { go('ialbum:' + r.cid); } });
  items.push({ label: ja ? '情報を見る' : 'Get Info', icon: 'infoc', act: () => songInfo(r) });
  if (!r.blob && r.src !== 'youtube') items.push({ label: ja ? 'オフライン用に保存' : 'Save for Offline', icon: 'download', act: () => saveOffline(r) });
  else if (r.dl) items.push({ label: ja ? 'オフライン保存済み' : 'Saved Offline', icon: 'check', act: () => {} });
  if (!inl) items.push({ label: t('addLib'), icon: 'plus', act: () => addToLib(r) });
  else items.push({ label: t('rmLib'), icon: 'trash', danger: true, act: async () => { await removeFromLib(r.id); render(); } });
  const m = /^pl:(.+)$/.exec(S.route);
  if (m) { const p = playlists.find(p => p.id === m[1]); if (p) items.push({ label: t('rmPl'), icon: 'xmark', act: () => { p.songs = p.songs.filter(id => id !== r.id); saveAll(); render(); } }); }
  menu(x, y, items);
}

/* ============ ナビゲーション ============ */
const main = $('#main');
function go(r) { S.stack = []; nav(r, false); }
function nav(r, push = true) {
  if (push) S.stack.push(S.route);
  S.route = r; if (innerWidth <= 1000) setSB(false);
  renderSidebar(); render(); main.scrollTo(0, 0);
}
function back() { const r = S.stack.pop(); if (r) { S.route = r; renderSidebar(); render(); } }
function setSB(v) { S.sb = v; document.body.classList.toggle('sb', v); rfKick(900); }

function render() {
  S.lists = {}; S.lk = 0; S.tok++;
  const el = document.createElement('div'); el.className = 'page'; main.replaceChildren(el);
  const [k, arg] = S.route.split(/:(.*)/s);
  const fn = { home: vHome, search: vSearch, new: vNew, radio: vRadio, iartist: vIArtist, library: vLibrary, recent: vRecentAdded, history: vHistory, top: vTop, artists: vArtists, albums: vAlbums, songs: vSongs, uploads: vUploads, playlists: vPlaylists, fav: vFav, pl: vPl, folder: vFolder, ialbum: vIAlbum, iaitem: vIAItem, lalbum: vLAlbum, lartist: vLArtist }[k] || vHome;
  fn(el, arg, S.tok);
}

/* ============ サイドバー & スマホ下部タブバー ============ */
const NAV = [['search', 'search', 'search'], ['home', 'house', 'home'], ['new', 'grid', 'new'], ['radio', 'radio', 'radio']];
const LIBN = [['recent', 'clock', 'recentAdded'], ['top', 'flame', 'topPlayed'], ['artists', 'mic', 'artists'], ['albums', 'stack', 'albums'], ['songs', 'note1', 'songs'], ['uploads', 'download', 'uploaded']];
class Spr {
  constructor(x, k, c, ex = .05, ev = .5) { this.x = x; this.t = x; this.v = 0; this.k = k; this.c = c; this.ex = ex; this.ev = ev; }
  step(dt) { this.v += (this.k * (this.t - this.x) - this.c * this.v) * dt; this.x += this.v * dt; }
  get rest() { return Math.abs(this.v) < this.ev && Math.abs(this.t - this.x) < this.ex; }
}
const PT = [['home', 'pthome', 'home'], ['new', 'ptgrid', 'new'], ['radio', 'ptradio', 'radio'], ['library', 'ptlib', 'library']];
const isPhone = () => /iPhone|iPod/.test(navigator.userAgent) || innerWidth <= 700;

function vLibrary(el) {
  const recentAdded = allSongs().sort((a, b) => (b.added || 0) - (a.added || 0)).slice(0, 8);
  const k = reg(recentAdded);
  const libPill = `<div class="lib-pill glass"><button class="ib" data-act="go" data-r="playlists" aria-label="${t('playlists')}">${ic('pladd')}</button><button class="ib" data-act="account" aria-label="${t('library')}">${ic('checklist')}</button></div>`;
  el.innerHTML = head(t('library'), libPill)
    + `<div class="tl libl">${LIBN.map(([r, i, l]) => `<div class="tr" data-act="go" data-r="${r}"><span class="lic">${ic(i)}</span><div class="ti"><b>${t(l)}</b></div>${ic('chevr')}</div>`).join('')}<div class="tr" data-act="go" data-r="playlists"><span class="lic">${ic('grid')}</span><div class="ti"><b>${t('allPl')}</b></div>${ic('chevr')}</div><div class="tr" data-act="go" data-r="fav"><span class="lic">${ic('star')}</span><div class="ti"><b>${t('fav')}</b></div>${ic('chevr')}</div></div>`
    + (recentAdded.length ? `<h2>${t('recentAdded')}</h2><div class="grid">${recentAdded.map((tr, i) => tile(null, tr.title, tr.artist, `data-act="play" data-l="${k}" data-i="${i}"`, tr)).join('')}</div>` : '');
}
function buildPhone() {
  const el = $('#ptab'); if (!el || el.firstChild) return;
  el.innerHTML = `<div class="ptbar glass"><i class="ptsel"></i><div class="ptrow">${PT.map(([r, i, l]) => `<button data-act="go" data-r="${r}">${ic(i)}<span>${t(l)}</span></button>`).join('')}</div><div class="tblens"><div class="lensv"></div><div class="lspec"></div></div></div><button class="ps glass" data-act="go" data-r="search" aria-label="Search">${ic('search')}</button>`;
  const pt = $('.ptbar', el);
  pt.addEventListener('pointerdown', e => {
    const b = e.target.closest('.ptrow button'); if (!b || (e.pointerType === 'mouse' && e.button)) return;
    if (document.body.classList.contains('min')) return;
    qDown = { x: e.clientX, y: e.clientY, pid: e.pointerId, btn: b }; clearTimeout(qT);
    qT = setTimeout(() => { if (qDown) qOpen(qDown.pid, qDown.x, qDown.btn); }, 180);
  });
  pt.addEventListener('pointermove', e => {
    if (!qDown) return;
    if (qOn) { qMove(e.clientX); return; }
    const dx = Math.abs(e.clientX - qDown.x), dy = Math.abs(e.clientY - qDown.y);
    if (dy > 12) { clearTimeout(qT); qDown = null; return; }
    if (dx > 8 && dx > dy) { clearTimeout(qT); qOpen(qDown.pid, e.clientX, qDown.btn); }
  });
  const end = () => { clearTimeout(qT); if (qOn) qClose(); qDown = null; };
  pt.addEventListener('pointerup', end); pt.addEventListener('pointercancel', end);
  pt.addEventListener('transitionend', e => { if (e.propertyName === 'width' && !document.body.classList.contains('min')) qSel($('.ptrow button.on', el)); });
  if (window.ResizeObserver) new ResizeObserver(() => { if (!qOn && !document.body.classList.contains('min')) qSel($('.ptrow button.on', el)); }).observe(pt);
  el.addEventListener('click', e => {
    if (qGuard) { e.stopPropagation(); e.preventDefault(); return; }
    if (document.body.classList.contains('min') && e.target.closest('.ptbar')) { e.stopPropagation(); e.preventDefault(); document.body.classList.remove('min'); return; }
    const b = e.target.closest('[data-r]');
    if (b && b.dataset.r === S.route && !np.classList.contains('open')) { e.stopPropagation(); e.preventDefault(); main.scrollTo({ top: 0, behavior: 'smooth' }); }
  }, true);
}

const qX = new Spr(0, 520, 34), qS = new Spr(.8, 380, 15, .002, .02), qO = new Spr(0, 520, 50, .01, .05), qSPR = [qX, qS, qO];
let qOn = false, qLW = 100, qHov = null, qClone = null, qT = 0, qRaf = 0, qLast = 0, qDown = null, qGuard = false, qGlass = null;
function qKick() { if (!qRaf) { qLast = performance.now(); qRaf = requestAnimationFrame(qLoop); } }
function qLoop(ts) {
  const dt = Math.min(.033, (ts - qLast) / 1000 || .016); qLast = ts;
  for (let i = 0; i < 4; i++) qSPR.forEach(s => s.step(dt / 4));
  qDraw(); qRaf = (qOn || !qSPR.every(s => s.rest)) ? requestAnimationFrame(qLoop) : 0;
}
function qDraw() {
  const pt = $('#ptab .ptbar'); if (!pt) return; const lens = $('.tblens', pt), row = $('.ptrow', pt);
  if (qClone && qO.x > .01) {
    const ls = Math.min(.4, Math.abs(qX.v) / 1500), sx = qS.x * (1 + ls), sy = qS.x * (1 - ls * .5), left = qX.x - qLW / 2;
    lens.style.opacity = Math.min(1, qO.x);
    lens.style.transform = `translateX(${left.toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    lens.style.setProperty('--st', ls.toFixed(3));
    qClone.style.left = (-left).toFixed(2) + 'px';
    const off = (.5 + ls * 7).toFixed(2);
    qClone.style.filter = `drop-shadow(${-off}px 0 0 rgba(255,60,120,.42)) drop-shadow(${off}px 0 0 rgba(60,170,255,.42))`;
    const hw = qLW * sx * Math.min(1, qO.x * 1.4), a = qX.x - hw / 2, b = qX.x + hw / 2;
    row.style.webkitMaskImage = row.style.maskImage = `linear-gradient(90deg,#000 ${a - 4}px,transparent ${a + 1}px,transparent ${b - 1}px,#000 ${b + 4}px)`;
  } else if (qClone && qO.t === 0) {
    lens.style.opacity = 0; row.style.webkitMaskImage = row.style.maskImage = ''; qClone.remove(); qClone = null; pt.classList.remove('lensing');
    if (qGlass) qGlass.update({ hidden: true });
    renderPhone();
  }
}
function qSel(b) { const sel = $('#ptab .ptsel'); if (sel && b && b.offsetWidth) { sel.style.opacity = 1; sel.style.width = b.offsetWidth + 'px'; sel.style.transform = `translateX(${b.offsetLeft}px)`; } }
function qOpen(pid, x, pressed) {
  const pt = $('#ptab .ptbar'), row = $('.ptrow', pt), lens = $('.tblens', pt), act = $('.ptrow button.on', pt) || pressed;
  if (!pt || !act) return;
  qOn = true; qHov = act.dataset.r; qLW = act.offsetWidth + 22; lens.style.width = qLW + 'px'; pt.classList.add('lensing');
  if (qClone) qClone.remove();
  qClone = row.cloneNode(true); qClone.removeAttribute('style'); qClone.className = 'ptc'; qClone.style.width = row.offsetWidth + 'px';
  const lv = $('.lensv', lens); lv.prepend(qClone);
  if (glassOn()) {
    const wk = engine === 'webkit';
    const opts = { hidden: false, refraction: 16 * ST.refr, bezel: .72, curvature: 3.5, ior: 1.5, chroma: wk ? 0 : .14, blur: 0, saturate: wk ? 1 : 1.35, brightness: 1, specular: .78, specularWidth: 2 };
    if (!qGlass) qGlass = createGlass(lv, { fit: true, ...opts });
    else qGlass.update(opts);
  } else if (qGlass) qGlass.update({ hidden: true });
  qX.x = qX.t = act.offsetLeft + act.offsetWidth / 2; qX.v = 0; qS.x = .8; qS.v = 0; qS.t = 1.28; qO.x = .02; qO.t = 1;
  try { pt.setPointerCapture(pid); } catch {}
  if (navigator.vibrate) navigator.vibrate(10);
  qMove(x);
}
function qMove(x) {
  const pt = $('#ptab .ptbar'), r = pt.getBoundingClientRect(), px = Math.max(0, Math.min(x - r.left, r.width));
  qX.t = Math.max(qLW / 2 - 8, Math.min(px, r.width - qLW / 2 + 8));
  const btns = $$('.ptrow button', pt), b = btns.find(b => px >= b.offsetLeft && px <= b.offsetLeft + b.offsetWidth) || btns[btns.length - 1];
  if (b.dataset.r !== qHov) { qHov = b.dataset.r; if (navigator.vibrate) navigator.vibrate(6); }
  if (qClone) $$('button', qClone).forEach(c => c.classList.toggle('on', c.dataset.r === qHov));
  qKick();
}
function qClose() {
  qOn = false; qGuard = true; setTimeout(() => qGuard = false, 160);
  const pt = $('#ptab .ptbar'), b = $$('.ptrow button', pt).find(b => b.dataset.r === qHov);
  if (b) { qX.t = b.offsetLeft + b.offsetWidth / 2; qSel(b); }
  qS.t = 1; setTimeout(() => { qO.t = 0; qKick(); }, 110);
  if (qHov && qHov !== S.route) go(qHov);
  qKick();
}
function renderPhone() {
  const el = $('#ptab'); if (!el) return; buildPhone();
  if (qOn) return;
  const k = S.route.split(':')[0], act = k === 'search' ? 'search' : LIBR.includes(k) || PLR.includes(k) ? 'library' : k;
  $$('.ptrow button', el).forEach(b => b.classList.toggle('on', b.dataset.r === act));
  $('.ps', el).classList.toggle('on', act === 'search');
  const on = $('.ptrow button.on', el), sel = $('.ptsel', el);
  if (on && !document.body.classList.contains('min')) requestAnimationFrame(() => qSel(on));
  else if (sel) sel.style.opacity = 0;
}
let lastSY = 0;
function phoneScroll() {
  if (!document.body.classList.contains('phone')) return;
  const y = main.scrollTop, d = y - lastSY;
  if (y < 30) document.body.classList.remove('min');
  else if (d > 14) { document.body.classList.add('min'); lastSY = y; }
  else if (d < -14) { document.body.classList.remove('min'); lastSY = y; }
  if (Math.abs(d) > 14 || y < 30) lastSY = y;
}
main.addEventListener('scroll', phoneScroll, { passive: true });
function applyPhone() {
  const p = isPhone(); document.body.classList.toggle('phone', p);
  if (p) { setSB(false); renderPhone(); } else document.body.classList.remove('min');
}
addEventListener('resize', () => { applyPhone(); });

function renderSidebar() {
  const scTop = ($('#sidebar .sbscroll') || { scrollTop: 0 }).scrollTop;
  renderTop(); renderPhone();
  const ni = (r, icon, label, extra = '') => `<button class="ni${S.route === r ? ' on' : ''}" data-act="go" data-r="${r}">${ic(icon)}<span>${esc(label)}</span>${extra}</button>`;
  const grp = (id, label, body) => `<button class="sg${S.col[id] ? ' c' : ''}" data-act="col" data-id="${id}"><span>${label}</span>${ic('chevd')}</button><div class="sgc${S.col[id] ? ' c' : ''}"><div>${body}</div></div>`;
  const pinThumb = r => {
    if (!r.startsWith('pl:')) return null;
    const p = playlists.find(x => x.id === r.slice(3));
    const tr = p && plSongs(p).find(x => artUrl(x));
    return tr ? `<span class="pin-cov" style="background-image:${esc(cssUrl(artUrl(tr)))}"></span>` : null;
  };
  const pinHTML = pins.length ? pins.map((p, i) => `<button class="ni${S.route === p.r ? ' on' : ''}" data-act="${S.edit ? 'unpin' : 'go'}" data-r="${esc(p.r)}" data-i="${i}">${S.edit ? `<span class="rm">${ic('xmark')}</span>` : (pinThumb(p.r) || ic(p.r === 'fav' ? 'star' : p.r.startsWith('pl') || p.r.startsWith('folder') ? 'plnote' : 'stack'))}<span>${esc(p.name)}</span></button>`).join('') : '';
  const pl = playlists.filter(p => !p.parent).map(p => ni((p.folder ? 'folder:' : 'pl:') + p.id, p.folder ? 'folder' : 'plnote', p.name)).join('');
  const sb = $('#sidebar');
  const bg = sb.querySelector(':scope > .lg-lens-bg');
  sb.innerHTML = `
    <div class="sbh"><button class="sb-edit" data-act="edit">${S.edit ? t('done') : (ja ? '編集' : 'Edit')}</button><button class="ib round" data-act="mode" data-m="tabs" aria-label="Tab bar">${ic('tabbar')}</button></div>
    <div class="sbscroll">${NAV.map(([r, i, l]) => ni(r, i, t(l))).join('')}
      ${grp('lib', t('library'), `<button class="sg sgi${S.col.pins ? ' c' : ''}" data-act="col" data-id="pins">${ic('pin')}<span>${t('pins')}</span>${ic('chevd')}</button><div class="sgc${S.col.pins ? ' c' : ''}"><div>${pinHTML}</div></div>` + LIBN.map(([r, i, l]) => ni(r, i, t(l))).join(''))}
      ${grp('pls', t('playlists'), ni('playlists', 'grid9', t('allPl')) + ni('fav', 'favtile', t('fav')) + pl)}
      <div style="height:12px"></div></div>
    <div class="profrow"><button class="prof" data-act="account"><span class="avatar">${ic('person')}</span><span>${esc(uname || t('name'))}</span></button><button class="ib" data-act="settings" aria-label="Settings">${ic('sliders')}</button></div>`;
  if (bg) sb.prepend(bg);
  const scEl = $('#sidebar .sbscroll'); if (scEl) scEl.scrollTop = scTop;
}

/* ============ 画面: ホーム ============ */
const YTSH = LS.get('ytsh', {});
async function ytCached(q) {
  const c = YTSH[q]; if (c && Date.now() - c.t < 30 * 60e3) return c.l;
  const l = (await ytSearch(q)).slice(0, 14); YTSH[q] = { t: Date.now(), l }; try { LS.set('ytsh', YTSH); } catch {} return l;
}
function ytShelves(el, tok) {
  const top = topTracks(6), arts = [...new Set(top.map(x => x.artist).filter(a => a && a !== 'YouTube'))];
  const shelves = [];
  if (arts[0]) shelves.push([ja ? `${arts[0]} のおすすめ` : `More from ${arts[0]}`, `${arts[0]} 人気曲`]);
  if (arts[1]) shelves.push([ja ? `${arts[1]} が好きなあなたへ` : `Because you like ${arts[1]}`, `${arts[1]} 公式 MV`]);
  shelves.push([ja ? 'YouTubeで人気の邦楽' : 'Popular on YouTube', ja ? '邦楽 人気 ランキング 公式' : 'top music hits official']);
  shelves.push([ja ? '新しい音楽(YouTube)' : 'New Music (YouTube)', ja ? '新曲 公式 MV' : 'new music video official']);
  shelves.push([ja ? 'アニソン' : 'Anime Songs', ja ? 'アニメ 主題歌 人気' : 'anime opening songs']);
  shelves.push([ja ? 'ボカロ' : 'Vocaloid', ja ? 'ボカロ 人気曲' : 'vocaloid popular']);
  shelves.push([ja ? '作業用・チル' : 'Chill & Focus', ja ? '作業用 BGM チル' : 'lofi chill focus music']);
  const box = $('#yts', el); if (!box) return;
  shelves.forEach(async ([title, q], n) => {
    await new Promise(r => setTimeout(r, n * 350));
    try {
      const l = await ytCached(q); if (tok !== S.tok || !l.length) return; const k = reg(l);
      const d = document.createElement('div'); d.innerHTML = `<h2>${esc(title)}</h2><div class="hs">${l.map((x, i) => tile(null, x.title, x.artist, `data-act="play" data-l="${k}" data-i="${i}"`, x)).join('')}</div>`;
      box.appendChild(d);
    } catch (e) { dlog('WARN', 'yt shelf', q, e && e.message); }
  });
}
async function vHome(el, _, tok) {
  const nm = uname || t('name');
  const station = `<div class="pick station" data-act="station" data-term="__mix"><span class="pmusic">${ic('note1')}Music</span><svg class="art" viewBox="0 0 100 133" preserveAspectRatio="xMidYMid slice"><polygon points="-6,6 62,66 -6,126" fill="#ffb11f"/><polygon points="6,28 42,66 6,104" fill="#ff7a1a"/><polygon points="14,44 28,66 14,88" fill="#ff4d2e"/></svg><small>${t('madeFor')}</small><b>${esc(nm)}${t('station')}</b></div>`;
  const mood = `<div class="pick mood" data-act="station" data-term="${ja ? 'リラックス' : 'relax chill'}"><span class="pmusic">${ic('note1')}Music</span><svg class="art" viewBox="0 0 100 133" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"><ellipse cx="55" cy="26" rx="22" ry="9"/><ellipse cx="50" cy="50" rx="36" ry="14"/><ellipse cx="46" cy="82" rx="44" ry="20"/></g></svg><small>${t('moodFor')}</small><b>${t('relax')}</b><p>${t('relaxD')}</p></div>`;
  const energy = `<div class="pick energy" data-act="station" data-term="${ja ? 'ワークアウト ダンス' : 'workout dance'}"><span class="pmusic">${ic('note1')}Music</span><svg class="art" viewBox="0 0 100 133" preserveAspectRatio="xMidYMid slice"><polygon points="62,16 20,68 46,68 32,116 82,58 54,58" fill="none" stroke="rgba(255,255,255,.78)" stroke-width="2" stroke-linejoin="round"/></svg><small>${t('moodFor')}</small><b>${ja ? 'エネルギー' : 'Energy'}</b><p>${ja ? 'ノンストップのパワーあふれるトラックと共に。' : 'Nonstop high-energy tracks to keep moving.'}</p></div>`;
  const rp = topTracks(5), replay = rp.length ? `<div class="pick replay" data-act="go" data-r="top"><span class="pmusic">${ic('note1')}Music</span><i>${ja ? 'リプレイ' : 'Replay'}</i><strong>${ja ? 'あなたの<br>ベスト' : 'Your<br>Best'}</strong><small>${esc([...new Set(rp.map(x => x.artist))].slice(0, 4).join(', '))}</small></div>` : '';
  el.innerHTML = head(t('home')) + `<h2>${t('topPicks')}</h2><div class="hs" id="picks">${replay}${station}${mood}${energy}</div>
    <h2 class="clk" data-act="go" data-r="history">${t('recent')} ${ic('chevr')}</h2><div id="rec"></div><div id="heavy"></div><div id="yts"></div><div id="charts"></div><div id="trend"></div>`;
  const rl = recent.map(unslim).filter(Boolean).slice(0, 14);
  if (rl.length) {
    const k = reg(rl);
    $('#rec', el).innerHTML = `<div class="hs">${rl.map((tr, i) => tile(null, tr.title, tr.artist, `data-act="play" data-l="${k}" data-i="${i}"`, tr)).join('')}</div>`;
  } else {
    $('#rec', el).innerHTML = `<small>${t('noRecent')}</small>`;
  }
  const hv = topTracks(14).filter(x => cnt[x.id] > 1);
  if (hv.length) { const k = reg(hv); $('#heavy', el).innerHTML = `<h2 class="clk" data-act="go" data-r="top">${t('heavy')} ${ic('chevr')}</h2><div class="hs">${hv.map((x, i) => tile(null, x.title, x.artist, `data-act="play" data-l="${k}" data-i="${i}"`, x)).join('')}</div>`; }
  ytShelves(el, tok);
  try {
    const als = await itAlbums(ja ? 'J-POP ヒット' : 'top hits', 14); if (tok !== S.tok) return;
    $('#picks', el).insertAdjacentHTML('beforeend', als.slice(0, 4).map(r => `<div class="pick art" style="background-image:${esc(cssUrl((r.artworkUrl100 || '').replace('100x100', '600x600')))}" data-act="go" data-r="ialbum:${r.collectionId}"><small>${t('album')}</small><b>${esc(r.collectionName)}</b><p>${esc(r.artistName)}</p></div>`).join(''));
    $('#charts', el).innerHTML = `<h2>${t('charts')} ${ic('chevr')}</h2><div class="hs">${als.slice(4).map(albumTile).join('')}</div>`;
  } catch {}
  try {
    const tr = await auTrending(14); if (tok !== S.tok) return; const k = reg(tr);
    $('#trend', el).innerHTML = `<h2>${t('trending')}</h2><div class="hs">${tr.map((x, i) => tile(null, x.title, x.artist, `data-act="play" data-l="${k}" data-i="${i}"`, x)).join('')}</div>`;
  } catch {}
}

/* ============ 検索 ============ */
const CATS = [['Pop', 'pop'], ['Hits', 'hits'], ['J-POP', 'j-pop'], ['Alternative', 'alternative'], ['Hip-Hop', 'hip hop'], ['Country', 'country'], ['Dance', 'dance'], ['Rock', 'rock'], ['Latin', 'latin'], ['R&B', 'r&b'], ['Jazz', 'jazz'], ['Classical', 'classical'], ['Electronic', 'electronic'], ['Anime', 'anime'], ['Soul / Funk', 'soul funk'], ['Reggae', 'reggae'], ['Blues', 'blues'], ['Lo-fi', 'lofi']];
const catHTML = () => CATS.map(([n, q], i) => `<div class="cat" style="--h:${(i * 47 + 340) % 360}" data-act="cat" data-q="${esc(q)}"><span>${n}</span>${ic('note')}</div>`).join('');
let sTimer;
function vSearch(el) {
  const seg = [['youtube', 'YouTube'], ['audius', 'Audius'], ['archive', 'Internet Archive'], ['commons', 'Wikimedia'], ['jamendo', 'Jamendo'], ['itunes', ja ? 'iTunes(30秒)' : 'iTunes (30s)'], ['lib', t('library')]];
  el.innerHTML = `<div class="sbar"><label class="glass sin${S.q ? ' hasv' : ''}">${ic('search')}<input id="q" type="search" placeholder="${t('searchPh')}" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search"><button id="qclr" class="qclr" type="button" data-act="sclr" aria-label="Clear">${ic('xcircfill')}</button></label><button class="ib glass sxb" data-act="sclr" aria-label="Clear">${ic('xmark')}</button><div class="seg glass">${seg.map(([k, l]) => `<button class="${S.src === k ? 'on' : ''}" data-act="seg" data-s="${k}">${l}</button>`).join('')}</div></div><div class="pseg"><div class="seg2p glass"><button class="${S.src !== 'lib' ? 'on' : ''}" data-act="seg" data-s="${S.on || 'audius'}">${ja ? 'オンライン' : 'Online'}</button><button class="${S.src === 'lib' ? 'on' : ''}" data-act="seg" data-s="lib">${t('library')}</button></div>${S.src !== 'lib' ? `<div class="chips2">${seg.slice(0, 6).map(([k, l]) => `<button class="${S.src === k ? 'on' : ''}" data-act="seg" data-s="${k}">${l}</button>`).join('')}</div>` : ''}</div><div id="res"></div>`;
  const qin = $('#q', el), sin = $('.sin', el);
  qin.addEventListener('input', e => {
    S.q = e.target.value;
    sin?.classList.toggle('hasv', !!S.q);
    clearTimeout(sTimer); sTimer = setTimeout(doSearch, 350);
  });
  qin.addEventListener('change', () => rememberSearch(S.q));
  qin.addEventListener('keydown', e => { if (e.key === 'Enter') rememberSearch(S.q); });
  doSearch();
}
function rememberSearch(q) { q = (q || '').trim(); if (q.length < 2) return; shist = [q, ...shist.filter(x => x !== q)].slice(0, 8); LS.set('shist', shist); }
async function doSearch() {
  const res = $('#res'); if (!res || S.route !== 'search') return;
  const my = ++S.tok, q = S.q.trim(); S.lists = {}; S.lk = 0;
  $('.sin')?.classList.toggle('hasv', !!S.q);
  const sOpts = { cls: 'sres-list', kind: true };
  if (!q && S.src !== 'lib') { res.innerHTML = (shist.length ? `<div class="hhead"><h2>${ja ? '最近検索された項目' : 'Recent Searches'}</h2><button data-act="clrh">${t('clear')}</button></div><div class="tl hrows">${shist.map(h => `<div class="tr" data-act="cat" data-q="${esc(h)}"><span class="hico">${ic('search')}</span><div class="ti"><b>${esc(h)}</b><small>${ja ? '検索' : 'Search'}</small></div><button class="ib" data-act="rmh" data-q="${esc(h)}" aria-label="Remove">${ic('xmark')}</button></div>`).join('')}</div>` : '') + `<h2>${t('browse')}</h2><div class="cats">${catHTML()}</div>`; return; }
  if (S.src === 'lib') {
    const ql = q.toLowerCase(), l = [...lib.values()].filter(x => !ql || (x.title + ' ' + x.artist + ' ' + x.album).toLowerCase().includes(ql));
    res.innerHTML = l.length ? rows(l, sOpts) : emptyHTML('search', q ? t('noRes') : t('noSongs')); return;
  }
  res.innerHTML = spinner;
  try {
    if (S.src === 'itunes') {
      const [songs, als] = await Promise.all([itSongs(q, 30), itAlbums(q, 12)]); if (my !== S.tok) return;
      res.innerHTML = (als.length ? `<h2>${t('albums')}</h2><div class="hs">${als.map(albumTile).join('')}</div>` : '') + (songs.length ? `<h2>${t('songs')}</h2>${rows(songs, sOpts)}` : '') || emptyHTML('search', t('noRes'));
    } else if (S.src === 'youtube') {
      ytEnsure(); const songs = await ytSearch(q); if (my !== S.tok) return;
      res.innerHTML = songs.length ? rows(songs, sOpts) : emptyHTML('search', t('noRes'));
    } else if (S.src === 'archive') {
      const items = await iaSearch(q); if (my !== S.tok) return;
      res.innerHTML = items.length ? `<div class="grid">${items.map(r => tile(`https://archive.org/services/img/${encodeURIComponent(r.identifier)}`, r.title || r.identifier, [].concat(r.creator || '').join(', '), `data-act="go" data-r="iaitem:${esc(r.identifier)}"`)).join('')}</div>` : emptyHTML('search', t('noRes'));
    } else if (S.src === 'commons') {
      const songs = await wcSearch(q); if (my !== S.tok) return;
      res.innerHTML = songs.length ? rows(songs, sOpts) : emptyHTML('search', t('noRes'));
    } else if (S.src === 'jamendo') {
      if (!jamKey()) { res.innerHTML = emptyHTML('search', ja ? 'Jamendo（CC音源をフル再生）には無料のclient_idが必要です。<br>developer.jamendo.com で取得できます。' : 'Jamendo (full CC tracks) needs a free client_id.<br>Get one at developer.jamendo.com.') + `<div class="ctr"><button class="pbtn glass" data-act="jamkey">${ja ? 'client_idを設定' : 'Set client_id'}</button></div>`; return; }
      const songs = await jamSearch(q); if (my !== S.tok) return;
      res.innerHTML = songs.length ? rows(songs, sOpts) : emptyHTML('search', t('noRes'));
    } else {
      const songs = await auSearch(q, 30); if (my !== S.tok) return;
      res.innerHTML = songs.length ? rows(songs, sOpts) : emptyHTML('search', t('noRes'));
    }
  } catch { if (my === S.tok) res.innerHTML = emptyHTML('search', t('err')); }
}

/* ============ 新着 / ラジオ ============ */
async function vNew(el, _, tok) {
  el.innerHTML = head(t('new')) + `<div id="n1">${spinner}</div>`;
  try {
    const [a, b, c] = await Promise.all([itAlbums(ja ? '新曲 邦楽' : 'new music 2026', 18), itAlbums(ja ? 'アニメ' : 'indie', 12), auTrending(20).catch(() => [])]); if (tok !== S.tok) return;
    const k = reg(c);
    $('#n1', el).innerHTML = `<h2>${ja ? '新作アルバム' : 'New Albums'}</h2><div class="hs">${a.map(albumTile).join('')}</div><h2>${ja ? 'ピックアップ' : 'Featured'}</h2><div class="hs">${b.map(albumTile).join('')}</div>${c.length ? `<h2>${t('trending')}</h2><div class="hs">${c.map((x, i) => tile(null, x.title, x.artist, `data-act="play" data-l="${k}" data-i="${i}"`, x)).join('')}</div>` : ''}`;
  } catch { $('#n1', el).innerHTML = emptyHTML('grid', t('err')); }
}
const RSTA = [
  { cls: 'rt1', q: 'pop hits', acc: '#fa2d48', html: '<span class="rt-one">1</span>' },
  { cls: 'rthits', q: 'top hits', acc: '#00a2ff', html: '<div class="rt-hits"><span>HITS</span><span>HITS</span><span>HITS</span></div>' },
  { cls: 'rtctry', q: 'country', acc: '#f5a623', html: '<svg class="rt-star" width="48" height="48" viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.2 2.9 6.6 7.1.65-5.4 4.7 1.65 7.05-6.25-3.75-6.25 3.75 1.65-7.05-5.4-4.7 7.1-.65z"/></svg><span class="rt-country">COUNTRY</span>' },
  { cls: 'rtuno', q: 'latin pop', acc: '#d9387a', html: '<span class="rt-uno">MÚSICA<br>UNO</span>' },
  { cls: 'rtclub', q: 'dance club', acc: '#8e8e93', html: '<span class="rt-club">club</span>' },
  { cls: 'rtchill', q: 'chill lofi', acc: '#198cff', html: '<span class="rt-chill">Chill</span>' },
];
const RLIVE = [
  ['1', ja ? 'ライブ · 毎日放送' : 'LIVE · Daily', ja ? 'Apple Music 1：今日の新曲・トップヒット' : 'Apple Music 1: New hits & exclusives', 'pop hits', 'linear-gradient(155deg,#ff3b5c 0%,#ff7a3c 100%)'],
  ['HITS', ja ? 'ライブ · ヒット選曲' : 'LIVE · Hits Mix', ja ? '時代を象徴する定番ポップ・ミックス' : 'Songs you know and love all day', 'top hits', 'linear-gradient(155deg,#1d5bff 0%,#35a7ff 100%)'],
  ['CHILL', ja ? 'ライブ · チル' : 'LIVE · Chill', ja ? '夜や作業に寄り添うチル＆ローファイ' : 'Mellow lo-fi & downtempo blends', 'chill lofi', 'linear-gradient(155deg,#3b2d66 0%,#1f3b5c 100%)'],
  ['ANIME', ja ? 'ライブ · アニソン' : 'LIVE · Anime', ja ? '話題のアニメソング＆サントラ特集' : 'Latest anime openings & soundtracks', 'anime', 'linear-gradient(155deg,#c43a9e 0%,#fa2d48 100%)'],
];
function vRadio(el) {
  el.innerHTML = head(t('radio'))
    + `<div class="rtiles">${RSTA.map(s => `<div class="rtile ${s.cls}" data-act="station" data-term="${esc(s.q)}"><div class="rtile-mark">${s.html}</div><small>${ic('note1')}Music <span class="rt-sub-acc" style="color:${s.acc}">radio</span></small></div>`).join('')}</div>`
    + `<h2>${ja ? 'オンエア中' : 'On Air'}</h2><div class="hs">${RLIVE.map(([art, badge, desc, q, g]) => `<div class="rlive" style="background:${g}" data-act="station" data-term="${esc(q)}"><div class="rlive-top"><span class="rlive-badge"><i></i>${esc(badge)}</span><div class="rlive-art">${esc(art)}</div></div><div class="rlive-bot"><b>${esc(art === '1' ? 'Apple Music 1' : art === 'HITS' ? 'Apple Music Hits' : art === 'CHILL' ? 'Apple Music Chill' : 'Anime Radio')}</b><p>${esc(desc)}</p></div></div>`).join('')}</div>`
    + `<h2>${ja ? 'ジャンル別ステーション' : 'Genre Stations'}</h2><div class="cats">${CATS.map(([n, q], i) => `<div class="cat" style="--h:${(i * 47 + 200) % 360}" data-act="station" data-term="${esc(q)}"><span>${n} ${ja ? 'ステーション' : 'Station'}</span>${ic('radio')}</div>`).join('')}</div>`;
}
async function station(term) {
  if (term === '__mix') {
    const cnt2 = {}; recent.map(unslim).filter(Boolean).forEach(x => cnt2[x.artist] = (cnt2[x.artist] || 0) + 1);
    term = Object.entries(cnt2).sort((a, b) => b[1] - a[1])[0]?.[0] || (ja ? 'J-POP' : 'pop hits');
  }
  toast(t('preparing'), 8000);
  try { let l = []; try { l = await auSearch(term, 40); } catch {} if (l.length < 5) l = await itSongs(term, 50); l = shuf(l); if (!l.length) throw 0; P.shuffle = true; play(l, 0); toast(term, 1500); }
  catch { toast(t('err')); }
}

/* ============ ライブラリ ============ */
const uploadBtns = () => `<div class="actrow"><button class="pbtn glass" data-act="upload">${ic('upload')}${t('upload')}</button><button class="pbtn glass" data-act="addurl">${ic('link')}${t('addUrl')}</button></div>`;
const allSongs = () => [...lib.values()];
function vSongs(el) { const l = allSongs().sort((a, b) => a.title.localeCompare(b.title, ja ? 'ja' : 'en')); el.innerHTML = head(t('songs')) + uploadBtns() + (l.length ? playBtns(l) + rows(l) : emptyHTML('note', t('noSongs'))); }
function vUploads(el) { const l = allSongs().filter(x => x.src === 'upload' || x.src === 'url').sort((a, b) => (b.added || 0) - (a.added || 0)); el.innerHTML = head(t('uploaded')) + uploadBtns() + (l.length ? playBtns(l) + rows(l) : emptyHTML('download', t('noSongs'))); }
function vHistory(el) { const l = recent.map(unslim).filter(Boolean); el.innerHTML = head(t('recent')) + (l.length ? playBtns(l) + rows(l) : emptyHTML('clock', t('noRecent'))); }
function vTop(el) { const l = topTracks(50); el.innerHTML = head(t('topPlayed')) + (l.length ? playBtns(l) + rows(l) : emptyHTML('flame', t('noRecent'))); }
function vRecentAdded(el) { const l = allSongs().sort((a, b) => (b.added || 0) - (a.added || 0)); el.innerHTML = head(t('recentAdded')) + uploadBtns() + (l.length ? rows(l) : emptyHTML('clock', t('noSongs'))); }
function playBtns(l) { const k = reg(l); return `<div class="dbtn" style="margin:6px 0 14px"><button class="pbtn glass" data-act="playall" data-l="${k}">${ic('play')}${t('play')}</button><button class="pbtn glass" data-act="playall" data-l="${k}" data-sh="1">${ic('shuffle')}${t('shuffle')}</button></div>`; }
function groupBy(l, f) { const m = new Map(); l.forEach(x => { const k = f(x); (m.get(k) || m.set(k, []).get(k)).push(x); }); return m; }
function vArtists(el) {
  const g = groupBy(allSongs(), x => x.artist);
  el.innerHTML = head(t('artists')) + (g.size ? `<div class="tl">${[...g].sort((a, b) => a[0].localeCompare(b[0])).map(([n, l]) => `<div class="tr" data-act="go" data-r="lartist:${esc(n)}"><div style="border-radius:50%;overflow:hidden;display:flex">${cov(l.find(x => x.art) || l[0], 'sm')}</div><div class="ti"><b>${esc(n)}</b><small>${l.length} ${t('songsN')}</small></div>${ic('chevr')}</div>`).join('')}</div>` : emptyHTML('mic', t('noSongs')));
}
function vAlbums(el) {
  const g = groupBy(allSongs(), x => x.artist + '|' + x.album);
  el.innerHTML = head(t('albums')) + (g.size ? `<div class="grid">${[...g].map(([k, l]) => tile(null, l[0].album || '—', l[0].artist, `data-act="go" data-r="lalbum:${esc(k)}"`, l.find(x => x.art) || l[0])).join('')}</div>` : emptyHTML('stack', t('noSongs')));
}
const doShare = async (title, text, url) => {
  try { if (navigator.share) await navigator.share({ title, text, url }); else { await navigator.clipboard.writeText(url || text); toast(ja ? 'リンクをコピーしました' : 'Link copied'); } } catch {}
};
const shareUrl = tr => /^https?:/.test(tr.url || '') && tr.src !== 'itunes' ? tr.url : (tr.cid ? `https://music.apple.com/album/${tr.cid}` : `https://www.google.com/search?q=${encodeURIComponent(tr.title + ' ' + tr.artist)}`);
function listItems(l, name) {
  return [
    { label: t('playNext'), icon: 'playnext', act: () => { if (P.i < 0) { play(l, 0); } else P.q.splice(P.i + 1, 0, ...l); toast(t('added')); } },
    { label: t('playLast'), icon: 'playlast', act: () => { if (P.i < 0) { play(l, 0); } else P.q.push(...l); toast(t('added')); } },
    { label: t('addPl'), icon: 'pladd', sub: playlists.filter(p => !p.folder).map(p => ({ label: p.name, icon: 'plnote', act: async () => { for (const r of l) { await addToLib(r, true); p.songs = p.songs || []; if (!p.songs.includes(r.id)) p.songs.push(r.id); } saveAll(); toast(t('added')); } })).concat([{ label: t('newPl'), icon: 'plus', act: async () => { const n = await ask(t('newPl'), t('plName'), name); if (n) { for (const r of l) await addToLib(r, true); playlists.push({ id: uid('pl'), name: n, songs: l.map(r => r.id) }); saveAll(); renderSidebar(); toast(t('added')); } } }]) },
    { label: ja ? '共有…' : 'Share…', icon: 'share', act: () => doShare(name || '', l.slice(0, 10).map(x => x.title + ' - ' + x.artist).join('\n'), location.href) },
  ];
}
async function vIArtist(el, name, tok) {
  el.innerHTML = head('', '', true) + spinner;
  const lc = s => (s || '').toLowerCase(), m = x => !!x.artist && (lc(x.artist).includes(lc(name)) || lc(name).includes(lc(x.artist)));
  const [ar, au1, it1] = await Promise.all([itunes(`search?term=${encodeURIComponent(name)}&entity=musicArtist&limit=1`).catch(() => ({ results: [] })), auSearch(name, 25).catch(() => []), itSongs(name, 15).catch(() => [])]);
  if (tok !== S.tok) return;
  const a = ar.results[0]; let albums = [];
  if (a && a.artistId && m({ artist: a.artistName })) { try { albums = (await itunes(`lookup?id=${a.artistId}&entity=album&limit=24`)).results.filter(x => x.collectionId && x.wrapperType === 'collection'); } catch {} if (tok !== S.tok) return; }
  const full = au1.filter(m), prev = it1.filter(m), tracks = [...full, ...prev];
  const loc = allSongs().filter(x => x.artist === name);
  const all = [...loc, ...tracks.filter(x => !loc.some(y => y.id === x.id))];
  const after = albums.length ? `<h2>${ja ? 'アルバム' : 'Albums'}</h2><div class="hs">${albums.map(albumTile).join('')}</div>` : '';
  const sim = au1.filter(x => !m(x)).slice(0, 12);
  const sm = sim.length ? `<h2>${ja ? '似ているアーティスト' : 'Similar Artists'}</h2><div class="hs">${[...new Map(sim.map(x => [x.artist, x])).values()].map(x => `<div class="tile" data-act="go" data-r="iartist:${esc(x.artist)}"><div style="border-radius:50%;overflow:hidden">${cov(x)}</div><b style="text-align:center">${esc(x.artist)}</b></div>`).join('')}</div>` : '';
  detail(el, { title: name, sub: [a && a.primaryGenreName, `${all.length} ${t('songsN')}`].filter(Boolean).join(' · '), art: albums[0] && (albums[0].artworkUrl100 || '').replace('100x100', '600x600'), tracks: all, noAlbum: false, after: after + sm, menu: [pinItem('iartist:' + name, name)] });
}
function detail(el, o) {
  const l = o.tracks, k = reg(l);
  el.innerHTML = head('', `<button class="ib glass" data-act="hmore" aria-label="More">${ic('ellipsis')}</button>`, true) + `<div class="dhead">${o.art ? `<div class="cov hd" style="background-image:${esc(cssUrl(o.art))}"></div>` : (o.collage || cov(l[0], 'hd'))}<div><h1>${esc(o.title)}</h1><p>${esc(o.sub || '')}</p><div class="dbtn"><button class="pbtn glass" data-act="playall" data-l="${k}">${ic('play')}${t('play')}</button><button class="pbtn glass" data-act="playall" data-l="${k}" data-sh="1">${ic('shuffle')}${t('shuffle')}</button></div></div></div>${l.length ? rows(l, { num: o.num, noAlbum: o.noAlbum }) : emptyHTML(o.icon || 'note', o.empty || t('noSongs'))}${o.after || ''}`;
  S.hmore = l.length ? [...(o.menu || []), '-', ...listItems(l, o.title)] : (o.menu || null);
}
function vLAlbum(el, k) { const l = allSongs().filter(x => x.artist + '|' + x.album === k); detail(el, { title: l[0]?.album || '—', sub: l[0]?.artist, tracks: l, noAlbum: true, menu: [pinItem(`lalbum:${k}`, l[0]?.album || '—')] }); }
function vLArtist(el, n) { const l = allSongs().filter(x => x.artist === n); detail(el, { title: n, sub: `${l.length} ${t('songsN')}`, tracks: l, menu: [pinItem(`lartist:${n}`, n)] }); }
async function vIAlbum(el, id, tok) {
  el.innerHTML = head('', '', true) + spinner;
  try {
    const r = (await itunes(`lookup?id=${id}&entity=song`)).results, c = r[0], tr = r.filter(x => x.wrapperType === 'track' && x.previewUrl).map(fromIt);
    if (tok !== S.tok) return;
    tr.forEach(x => { x.dur = 0; });
    detail(el, { title: c.collectionName, sub: `${c.artistName} · ${c.primaryGenreName || ''} · ${(c.releaseDate || '').slice(0, 4)}`, art: (c.artworkUrl100 || '').replace('100x100', '600x600'), tracks: tr, num: true, noAlbum: true, menu: [pinItem(`ialbum:${id}`, c.collectionName), { label: t('addLib'), icon: 'plus', act: async () => { for (const x of tr) await addToLib(x, true); toast(t('added')); } }] });
  } catch { el.innerHTML = head('', '', true) + emptyHTML('stack', t('err')); }
}
async function vIAItem(el, id, tok) {
  el.innerHTML = head('', '', true) + spinner;
  try {
    const { md, tracks } = await iaItem(id); if (tok !== S.tok) return;
    detail(el, { title: md.title || id, sub: [].concat(md.creator || 'Internet Archive').join(', '), art: `https://archive.org/services/img/${encodeURIComponent(id)}`, tracks, num: true, noAlbum: true, empty: ja ? '再生できるmp3/m4aが見つかりません' : 'No playable mp3/m4a found', menu: [pinItem('iaitem:' + id, md.title || id), { label: t('addLib'), icon: 'plus', act: async () => { for (const x of tracks) await addToLib(x, true); toast(t('added')); } }] });
  } catch { el.innerHTML = head('', '', true) + emptyHTML('stack', t('err')); }
}
const pinItem = (r, name) => pins.some(p => p.r === r) ? { label: t('unpin'), icon: 'pin', act: () => { pins = pins.filter(p => p.r !== r); saveAll(); renderSidebar(); } } : { label: t('pin'), icon: 'pin', act: () => { pins.push({ r, name }); saveAll(); renderSidebar(); toast(t('added')); } };

/* ============ プレイリスト (.pltile 使用) ============ */
const plSongs = p => (p.songs || []).map(id => lib.get(id)).filter(Boolean);
const collageOf = p => { const a = plSongs(p).filter(x => x.art).slice(0, 4); if (a.length >= 4) return `<div class="collage">${a.map(x => cov(x)).join('')}</div>`; return a.length ? cov(a[0]) : `<div class="cov gen" style="--h:${hue(p.name)}">${ic('plnote')}</div>`; };
function vPlaylists(el) {
  const top = playlists.filter(p => !p.parent);
  el.innerHTML = head(t('playlists'), `<button class="ib glass" data-act="plmenu" aria-label="Playlist menu">${ic('ellipsis')}</button>`) +
    `<div class="grid"><div class="pltile" data-act="go" data-r="fav"><div class="favtile">${ic('starfill')}</div><b>${t('fav')} ★</b></div>${top.map(p => `<div class="pltile" data-act="go" data-r="${p.folder ? 'folder' : 'pl'}:${p.id}">${p.folder ? `<div class="favtile" style="color:var(--fg2)">${ic('folder')}</div>` : collageOf(p)}<b>${esc(p.name)}</b><small>${p.folder ? playlists.filter(x => x.parent === p.id).length + ' ' + t('pls') : plSongs(p).length + ' ' + t('songsN')}</small><button class="ib glass dots" data-act="pmore" data-id="${p.id}" aria-label="More">${ic('ellipsis')}</button></div>`).join('')}</div>`;
}
function vFav(el) { const l = [...favs].map(id => lib.get(id)).filter(Boolean); detail(el, { title: t('fav'), sub: `${l.length} ${t('songsN')}`, tracks: l, empty: t('notFav'), icon: 'star', collage: `<div class="cov hd" style="display:grid;place-items:center;font-size:90px;color:var(--acc);background:var(--card)">${ic('starfill')}</div>`, menu: [pinItem('fav', t('fav'))] }); }
function vPl(el, id) {
  const p = playlists.find(x => x.id === id); if (!p) return go('playlists');
  const l = plSongs(p); detail(el, { title: p.name, sub: `${l.length} ${t('songsN')}`, tracks: l, empty: t('empPl'), icon: 'plnote', collage: `<div class="hd" style="width:min(220px,30vw)">${collageOf(p)}</div>`, menu: plMenu(p) });
}
function vFolder(el, id) {
  const f = playlists.find(x => x.id === id); if (!f) return go('playlists'); const ch = playlists.filter(x => x.parent === id);
  el.innerHTML = head(f.name, `<button class="ib glass" data-act="pmore" data-id="${id}" aria-label="More">${ic('ellipsis')}</button>`, true) + (ch.length ? `<div class="grid">${ch.map(p => `<div class="pltile" data-act="go" data-r="pl:${p.id}">${collageOf(p)}<b>${esc(p.name)}</b><small>${plSongs(p).length} ${t('songsN')}</small><button class="ib glass dots" data-act="pmore" data-id="${p.id}" aria-label="More">${ic('ellipsis')}</button></div>`).join('')}</div>` : emptyHTML('folder', t('noPl')));
}
function plMenu(p) {
  const folders = playlists.filter(x => x.folder && x.id !== p.id);
  const it = [pinItem((p.folder ? 'folder:' : 'pl:') + p.id, p.name),
    { label: t('rename'), icon: 'quote', act: async () => { const n = await ask(t('rename'), '', p.name); if (n) { p.name = n; saveAll(); renderSidebar(); render(); } } }];
  if (!p.folder && folders.length) it.push({ label: t('toFolder'), icon: 'folder', sub: folders.map(f => ({ label: f.name, icon: 'folder', act: () => { p.parent = f.id; saveAll(); renderSidebar(); render(); } })) });
  if (p.parent) it.push({ label: t('out'), icon: 'xmark', act: () => { delete p.parent; saveAll(); render(); } });
  it.push('-', { label: t('del'), icon: 'trash', danger: true, act: () => { playlists = playlists.filter(x => x.id !== p.id).map(x => x.parent === p.id ? (delete x.parent, x) : x); pins = pins.filter(x => !x.r.endsWith(':' + p.id)); saveAll(); renderSidebar(); S.stack.length ? back() : go('playlists'); } });
  return it;
}

async function addUrlFlow() {
  const r = await ask(t('addUrl'), t('urlPh'), '', t('titlePh'));
  if (!r || !/^https?:\/\//i.test(r[0])) return;
  const [url, title] = r;
  let name = (url.split('/').pop() || '').split('?')[0];
  try { name = decodeURIComponent(name); } catch {}
  let host = ''; try { host = new URL(url).hostname; } catch {}
  await addToLib({ id: uid('ur'), title: title || name || url, artist: host, album: ja ? '外部URL' : 'Web', dur: 0, url, art: null, src: 'url' });
  render();
}

/* ============ クリック処理 ============ */
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const d = a.dataset, rect = a.getBoundingClientRect();
  switch (d.act) {
    case 'go': a.closest('#sidebar, #ptab') ? go(d.r) : nav(d.r); break;
    case 'back': back(); break;
    case 'play': { const l = S.lists[d.l]; if (l) { if (cur() && l[+d.i].id === cur().id) toggle(); else play(l, +d.i); } break; }
    case 'more': openTrackMenu(a, rect.left - 220, rect.bottom + 4); break;
    case 'playall': { const l = S.lists[d.l]; if (l && l.length) { P.shuffle = !!d.sh; play(d.sh ? shuf(l) : l, 0); } break; }
    case 'mode': S.mode = d.m; applyMode(); break;
    case 'tplay': playLib(false); break;
    case 'tshuf': playLib(true); break;
    case 'tmore': menu(rect.right - 250, rect.bottom + 8, [{ label: t('upload'), icon: 'upload', act: () => $('#file').click() }, { label: t('addUrl'), icon: 'link', act: () => addUrlFlow() }, glassItem(), settingsItem(), '-', { label: ja ? 'サイドバーに切り替え' : 'Switch to Sidebar', icon: 'sidebar', act: () => { S.mode = 'sidebar'; applyMode(); } }]); break;
    case 'sidebar': setSB(!S.sb); break;
    case 'col': S.col[d.id] = !S.col[d.id]; saveAll(); renderSidebar(); break;
    case 'edit': S.edit = !S.edit; renderSidebar(); break;
    case 'unpin': pins.splice(+d.i, 1); saveAll(); renderSidebar(); break;
    case 'name': { const n = await ask(t('yourName'), t('name'), uname, undefined, true); if (n !== null) { uname = n; LS.set('name', n); renderSidebar(); if (S.route === 'home') render(); } break; }
    case 'sclr': S.q = ''; { const i = $('#q'); if (i) { i.value = ''; i.blur(); } } doSearch(); break;
    case 'rmh': shist = shist.filter(x => x !== d.q); LS.set('shist', shist); doSearch(); break;
    case 'account': openAccount(); break;
    case 'seg':
      S.src = d.s;
      if (d.s !== 'lib') { LS.set('src', d.s); S.on = d.s; }
      if (document.body.classList.contains('phone')) { render(); break; }
      $$('.seg button').forEach(b => b.classList.toggle('on', b === a));
      doSearch();
      break;
    case 'cat': S.q = d.q; { const i = $('#q'); if (i) i.value = d.q; } doSearch(); break;
    case 'clrh': shist = []; LS.set('shist', shist); render(); break;
    case 'settings': openSettings(); break;
    case 'qrm': { const i = +d.i; if (i !== P.i) { P.q.splice(i, 1); if (i < P.i) P.i--; npPanel('queue'); } break; }
    case 'qclear': P.q.splice(P.i + 1); npPanel('queue'); break;
    case 'station': station(d.term); break;
    case 'jamkey': { const k = await ask('Jamendo client_id', 'client_id', jamKey()); if (k) { LS.set('jamendo', k); doSearch(); } break; }
    case 'upload': $('#file').click(); break;
    case 'addurl': addUrlFlow(); break;
    case 'plmenu': menu(rect.right - 250, rect.bottom + 8, [{ label: t('newPl'), icon: 'plnote', act: async () => { const n = await ask(t('newPl'), t('plName')); if (n) { playlists.push({ id: uid('pl'), name: n, songs: [] }); saveAll(); renderSidebar(); render(); } } }, { label: t('newFolder'), icon: 'folder', act: async () => { const n = await ask(t('newFolder'), t('fName')); if (n) { playlists.push({ id: uid('fo'), name: n, folder: true }); saveAll(); renderSidebar(); render(); } } }]); break;
    case 'pmore': { e.stopPropagation(); const p = playlists.find(x => x.id === d.id); if (p) menu(rect.left - 150, rect.bottom + 6, plMenu(p)); break; }
    case 'hmore': if (S.hmore) menu(rect.right - 250, rect.bottom + 8, S.hmore); break;
  }
});
$('#file').addEventListener('change', e => { importFiles(e.target.files); e.target.value = ''; });
['dragenter', 'dragover'].forEach(n => addEventListener(n, e => { e.preventDefault(); document.body.classList.add('dragover'); }));
['dragleave', 'drop'].forEach(n => addEventListener(n, e => { e.preventDefault(); if (n === 'drop' || e.target === document.documentElement) document.body.classList.remove('dragover'); if (n === 'drop') importFiles(e.dataTransfer.files); }));
$('#scrim').addEventListener('click', () => setSB(false));
document.addEventListener('pointermove', e => {
  const g = e.target.closest && e.target.closest('.glass'); if (!g) return;
  const r = g.getBoundingClientRect(); if (!r.width || !r.height) return;
  g.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
  g.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
  g.classList.add('lit');
});
document.addEventListener('pointerout', e => { const g = e.target.closest && e.target.closest('.glass'); if (g && !g.contains(e.relatedTarget)) g.classList.remove('lit'); });
$('#sbopen').innerHTML = ic('sidebar');

/* ============ 上部タブバー + Liquid Glassレンズ(スプリング物理) ============ */
const TABS = [['home', 'home'], ['new', 'new'], ['radio', 'radio'], ['lib', 'library'], ['pls', 'playlists']];
const TABROUTE = { home: 'home', new: 'new', radio: 'radio', lib: 'songs', pls: 'playlists', search: 'search' };
const LIBR = ['library', 'recent', 'history', 'top', 'artists', 'albums', 'songs', 'uploads', 'lalbum', 'lartist'];
const PLR = ['playlists', 'fav', 'pl', 'folder'];
const tabOf = r => { const k = r.split(':')[0]; if (['home', 'new', 'radio', 'search'].includes(k)) return k; if (LIBR.includes(k)) return 'lib'; if (PLR.includes(k)) return 'pls'; return null; };
function playLib(sh) {
  const l = allSongs().sort((a, b) => a.title.localeCompare(b.title, ja ? 'ja' : 'en'));
  if (!l.length) return toast(t('noSongs').replace(/<br>/g, ' '));
  P.shuffle = sh; play(sh ? shuf(l) : l, 0);
}
function buildTop() {
  $('#topbar').innerHTML = `<div class="tbar glass"><button class="tbi" data-act="mode" data-m="sidebar" aria-label="Sidebar">${ic('sidebar')}</button>
    <div class="tbtabs"><div class="tbreal"><i class="tbpill"></i>${TABS.map(([id, l]) => `<button class="tbt" data-tab="${id}">${t(l)}</button>`).join('')}</div><div class="tblens"><div class="lensv"></div><div class="lspec"></div></div></div>
    <button class="tbi" data-tab="search" aria-label="Search">${ic('search')}</button></div>
    <div class="tright"><button class="ib glass" data-act="tplay" aria-label="Play">${ic('play')}</button><button class="ib glass" data-act="tshuf" aria-label="Shuffle">${ic('shuffle')}</button><button class="ib glass" data-act="tmore" aria-label="More">${ic('ellipsis')}</button></div>`;
}

const pX = new Spr(0, 300, 21), pW = new Spr(80, 300, 22), pS = new Spr(1, 420, 17, .002, .02),
  lX = new Spr(0, 520, 34), lS = new Spr(.8, 380, 15, .002, .02), lO = new Spr(0, 520, 50, .01, .05);
const SPR = [pX, pW, pS, lX, lS, lO];
let LW = 100, lensOn = false, hov = null, placed = false, raf = 0, lastT = 0, cloneEl = null, guard = false, topGlass = null;
const gTabs = () => $('#topbar .tbtabs');
function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(ts) {
  const dt = Math.min(.033, (ts - lastT) / 1000 || .016); lastT = ts;
  for (let i = 0; i < 4; i++) SPR.forEach(s => s.step(dt / 4));
  draw();
  raf = (lensOn || !SPR.every(s => s.rest)) ? requestAnimationFrame(loop) : 0;
}
function draw() {
  const root = gTabs(); if (!root) return;
  const real = $('.tbreal', root), pill = $('.tbpill', real), lens = $('.tblens', root);
  const st = Math.min(.3, Math.abs(pX.v) / 2400);
  pill.style.width = pW.x + 'px';
  pill.style.transform = `translateX(${pX.x}px) scale(${((1 + st) * pS.x).toFixed(4)},${((1 - st * .45) * pS.x).toFixed(4)})`;
  if (cloneEl && lO.x > .01) {
    const ls = Math.min(.4, Math.abs(lX.v) / 1500);
    const sx = lS.x * (1 + ls), sy = lS.x * (1 - ls * .5), left = lX.x - LW / 2;
    lens.style.opacity = Math.min(1, lO.x);
    lens.style.transform = `translateX(${left.toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    lens.style.setProperty('--st', ls.toFixed(3));
    cloneEl.style.left = (-left).toFixed(2) + 'px';
    const cp = $('.tbpill', cloneEl); cp.style.width = pill.style.width; cp.style.transform = pill.style.transform;
    const off = (.5 + ls * 7).toFixed(2);
    cloneEl.style.filter = `drop-shadow(${-off}px 0 0 rgba(255,60,120,.42)) drop-shadow(${off}px 0 0 rgba(60,170,255,.42))`;
    const hw = LW * sx * Math.min(1, lO.x * 1.4), a = lX.x - hw / 2, b = lX.x + hw / 2;
    real.style.webkitMaskImage = real.style.maskImage = `linear-gradient(90deg,#000 ${a - 4}px,transparent ${a + 1}px,transparent ${b - 1}px,#000 ${b + 4}px)`;
  } else if (cloneEl && lO.t === 0) {
    lens.style.opacity = 0; real.style.webkitMaskImage = real.style.maskImage = ''; cloneEl.remove(); cloneEl = null; root.classList.remove('lensing');
    if (topGlass) topGlass.update({ hidden: true });
  }
}
function renderTop() {
  const tp = $('#topbar'); if (!tp.firstChild) buildTop();
  const k = tabOf(S.route); if (k) S.tab = k;
  $$('.tbt', tp).forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  $('.tbi[data-tab=search]', tp).classList.toggle('on', S.tab === 'search');
  const on = $('.tbt.on', tp), root = $('.tbtabs', tp);
  root.style.setProperty('--po', on ? 1 : 0);
  if (on && !lensOn) {
    pX.t = on.offsetLeft; pW.t = on.offsetWidth;
    if (!placed && on.offsetWidth) { pX.x = pX.t; pW.x = pW.t; pX.v = pW.v = 0; placed = true; }
    kick();
  }
}
function applyMode(init) {
  const tabs = S.mode === 'tabs';
  document.body.classList.toggle('tabs', tabs);
  if (tabs) setSB(false); else setSB(init ? innerWidth > 1000 : true);
  LS.set('mode', S.mode); placed = false; renderTop(); renderSidebar(); rfKick(900);
  requestAnimationFrame(() => requestAnimationFrame(() => { placed = false; renderTop(); }));
}
addEventListener('resize', () => { placed = false; renderTop(); });

function openLens(pid, x) {
  const root = gTabs(), real = $('.tbreal', root), lens = $('.tblens', root), act = $('.tbt.on', real); if (!act) return;
  lensOn = true; root.classList.add('lensing'); hov = act.dataset.tab; LW = act.offsetWidth + 28; lens.style.width = LW + 'px';
  if (cloneEl) cloneEl.remove();
  cloneEl = real.cloneNode(true); cloneEl.removeAttribute('style'); cloneEl.classList.add('lensc'); cloneEl.style.width = real.offsetWidth + 'px';
  const lv = $('.lensv', lens); lv.prepend(cloneEl);
  if (glassOn()) {
    const wk = engine === 'webkit';
    const opts = { hidden: false, refraction: 16 * ST.refr, bezel: .72, curvature: 3.5, ior: 1.5, chroma: wk ? 0 : .14, blur: 0, saturate: wk ? 1 : 1.35, brightness: 1, specular: .78, specularWidth: 2 };
    if (!topGlass) topGlass = createGlass(lv, { fit: true, ...opts });
    else topGlass.update(opts);
  } else if (topGlass) topGlass.update({ hidden: true });
  lX.x = lX.t = act.offsetLeft + act.offsetWidth / 2; lX.v = 0;
  lS.x = .8; lS.v = 0; lS.t = 1.3; lO.x = .02; lO.t = 1; pS.t = 1;
  try { $('#topbar').setPointerCapture(pid); } catch {}
  if (navigator.vibrate) navigator.vibrate(10);
  moveLens(x);
}
function moveLens(x) {
  const root = gTabs(), r = root.getBoundingClientRect();
  const px = Math.max(0, Math.min(x - r.left, r.width));
  lX.t = Math.max(LW / 2 - 12, Math.min(px, r.width - LW / 2 + 12));
  const btns = $$('.tbreal .tbt', root);
  const b = btns.find(b => px >= b.offsetLeft && px <= b.offsetLeft + b.offsetWidth) || btns[btns.length - 1];
  if (b.dataset.tab !== hov) { hov = b.dataset.tab; if (navigator.vibrate) navigator.vibrate(6); }
  pX.t = b.offsetLeft; pW.t = b.offsetWidth; root.style.setProperty('--po', 1);
  if (cloneEl) $$('.tbt', cloneEl).forEach(c => c.classList.toggle('on', c.dataset.tab === hov));
  kick();
}
function closeLens() {
  lensOn = false; guard = true; setTimeout(() => guard = false, 140);
  const b = $$('.tbreal .tbt', gTabs()).find(b => b.dataset.tab === hov);
  if (b) lX.t = b.offsetLeft + b.offsetWidth / 2;
  lS.t = 1; setTimeout(() => { lO.t = 0; kick(); }, 110);
  if (hov && hov !== S.tab) go(TABROUTE[hov]); else renderTop();
  kick();
}
(function lensInit() {
  const tp = $('#topbar'); let timer = null, start = null, pid = null, curX = 0;
  tp.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b || guard || lensOn) return;
    const target = TABROUTE[b.dataset.tab];
    if (S.route === target && !np.classList.contains('open')) { main.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    go(target);
  });
  tp.addEventListener('contextmenu', e => e.preventDefault());
  tp.addEventListener('pointerdown', e => {
    const b = e.target.closest('.tbreal .tbt.on'); if (!b || lensOn) return;
    start = { x: e.clientX, y: e.clientY }; curX = e.clientX; pid = e.pointerId;
    pS.t = 1.08; kick();
    timer = setTimeout(() => { if (start) openLens(pid, curX); }, 180);
  });
  tp.addEventListener('pointermove', e => {
    curX = e.clientX; if (!start) return;
    if (lensOn) return moveLens(e.clientX);
    const dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
    if (dy > 12) { clearTimeout(timer); start = null; pS.t = 1; kick(); return; }
    if (dx > 8 && dx > dy) { clearTimeout(timer); openLens(pid, e.clientX); }
  });
  const end = () => { clearTimeout(timer); pS.t = 1; if (lensOn) closeLens(); start = null; kick(); };
  tp.addEventListener('pointerup', end); tp.addEventListener('pointercancel', end);
})();

/* ============ 設定 (外観・アクセント・Liquid Glass調整) ============ */
const DEF = { ap: 'auto', acc: '#fa2d48', refr: 1, blur: 1.2, lg: .5, bold: 0, rp: 0, rm: 0, fs: 1, auto: 0, resume: 1 };
const ST = Object.assign({}, DEF, LS.get('set', {}));
const ACCS = ['#fa2d48', '#ff375f', '#ff9f0a', '#0a84ff', '#bf5af2', '#30d158'];
const mqOrig = new WeakMap();
const effDark = () => ST.ap === 'dark' || (ST.ap === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);

function applyAppearance(mode) {
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules) {
      if (r.type !== CSSRule.MEDIA_RULE) continue;
      if (!mqOrig.has(r)) mqOrig.set(r, r.media.mediaText);
      const o = mqOrig.get(r);
      if (/prefers-color-scheme:\s*dark/.test(o)) {
        r.media.mediaText = mode === 'dark' ? 'all' : mode === 'light' ? 'not all' : o;
      } else if (/prefers-color-scheme:\s*light/.test(o)) {
        r.media.mediaText = mode === 'light' ? 'all' : mode === 'dark' ? 'not all' : o;
      }
    }
  }
  const dk = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const bg = dk ? '#000000' : '#ffffff';
  document.documentElement.style.colorScheme = dk ? 'dark' : 'light';
  document.documentElement.style.backgroundColor = bg;
  if (document.body) document.body.style.backgroundColor = bg;
  document.documentElement.classList.toggle('lt', !dk);
  document.documentElement.classList.toggle('dk', dk);
  $('#theme-color')?.setAttribute('content', np.classList.contains('open') ? '#10131c' : bg);
}
function applySettings(rebuild) {
  const root = document.documentElement.style;
  root.setProperty('--acc', ST.acc);
  root.setProperty('--rfstr', String(ST.refr));
  root.setProperty('--rfblur', ST.blur + 'px');
  root.setProperty('--rfbezelblur', (ST.blur * .45).toFixed(2) + 'px');
  root.setProperty('--rfto', ST.lg * 2);
  document.body.classList.toggle('lg-tinted', ST.blur > 2.5);
  applyAppearance(ST.ap);
  if (rebuild) updateGlassOptics();
}
const settingsItem = () => ({ label: ja ? '設定…' : 'Settings…', icon: 'sliders', act: openSettings });
function applyExtra() {
  document.body.classList.toggle('bold', !!ST.bold);
  document.body.classList.toggle('noprlx', !!ST.rp);
  document.body.classList.toggle('noanim', !!ST.rm);
  P.auto = !!ST.auto;
  document.documentElement.style.setProperty('--rfto', ST.lg * 2);
  document.documentElement.style.setProperty('--fs', ST.fs || 1);
}
const SECS = [
  [['playback', 'note', '#ff375f', ['再生', 'Playback']], ['sources', 'globe', '#0a84ff', ['音楽サービス', 'Music Services']]],
  [['appearance', 'contrast', '#8e8e93', ['外観', 'Appearance']], ['glass', 'stack', '#40c8e0', ['Liquid Glass', 'Liquid Glass']], ['display', 'sunfill', '#0a84ff', ['画面表示と文字サイズ', 'Display & Text Size']], ['access', 'access', '#0a84ff', ['アクセシビリティ', 'Accessibility']]],
  [['library', 'ptlib', '#ff9f0a', ['ライブラリ', 'Library']], ['log', 'infoc', '#ff453a', ['ログ', 'Logs']], ['about', 'gear', '#aeaeb2', ['情報', 'About']]],
];
function openAccount() {
  let el = $('#acct'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'acct'; document.body.appendChild(el);
  const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 420); };
  const row = (l, ic2, act, chev) => `<button class="arow" data-a="${act}">${ic2 ? `<span class="ai">${ic(ic2)}</span>` : ''}<span>${l}</span>${chev ? `<b>${ic('chevr')}</b>` : ''}</button>`;
  const pill = (l, i, act) => `<button class="apill" data-a="${act}">${ic(i)}<span>${l}</span></button>`;
  el.innerHTML = `<div class="ash"><div class="ahd"><span class="alogo">${ic('note')}</span><h2>${ja ? 'アカウント' : 'Account'}</h2><lg-button class="sx" radius="capsule" data-a="close" aria-label="Close">${ic('xmark')}</lg-button></div>
    <div class="abody"><button class="aprof" data-a="profile"><span class="avatar">${ic('person')}</span><span><b>${esc(uname || t('name'))}</b><small>${ja ? 'プロフィール、設定' : 'Profile & settings'}</small></span><b class="chv">${ic('chevr')}</b></button>
    <button class="abig" data-a="upload">${ja ? 'ライブラリに曲を追加' : 'Add Music to Library'}</button><p class="aft">${ja ? '端末のファイルやURLから、あなたのライブラリに追加できます。' : 'Add files from your device or a URL.'}</p>
    <div class="agrp">${row(ja ? '再生履歴' : 'Play History', '', 'hist', 1)}${row(ja ? 'よく再生した項目' : 'Most Played', '', 'top', 1)}</div>
    <div class="apills">${pill(ja ? 'アップロード' : 'Upload', 'upload', 'upload')}${pill(ja ? 'URLを追加' : 'Add URL', 'link', 'url')}${pill(ja ? 'アプリを共有' : 'Share App', 'share', 'share')}</div>
    <div class="agrp blue">${row(ja ? 'お気に入りの曲' : 'Favorite Songs', 'star', 'fav')}${row(ja ? 'ミュージック設定' : 'Music Settings', 'gear', 'settings')}</div></div></div>`;
  requestAnimationFrame(() => el.classList.add('show'));
  el.onclick = async e => {
    if (e.target === el) return close();
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'close') return close();
    if (a === 'profile') { close(); openSettings('profile'); }
    else if (a === 'settings') { close(); openSettings(); }
    else if (a === 'upload') { $('#file').click(); }
    else if (a === 'url') { close(); addUrlFlow(); }
    else if (a === 'share') doShare('Music', ja ? '音楽プレイヤーPWA' : 'Music PWA', location.href.split('#')[0]);
    else if (a === 'hist') { close(); go('history'); }
    else if (a === 'top') { close(); go('top'); }
    else if (a === 'fav') { close(); go('fav'); }
  };
}
function cleanBackup(j) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
  const str = (v, n = 200) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = v => Number.isFinite(+v) ? +v : 0;
  const httpOrNull = v => typeof v === 'string' && /^https?:\/\//i.test(v) ? v.slice(0, 2000) : null;
  const cid = v => (typeof v === 'string' || typeof v === 'number') ? v : undefined;
  const ids = (a, n = 5000) => Array.isArray(a) ? a.filter(x => typeof x === 'string' && x.length < 300).slice(0, n) : [];
  const SRCS = ['itunes', 'youtube', 'audius', 'archive', 'commons', 'jamendo', 'url'];
  const trk = m => {
    const o = { id: str(m.id, 300), title: str(m.title, 300) || 'Untitled', artist: str(m.artist), album: str(m.album), art: httpOrNull(m.art), url: httpOrNull(m.url), dur: num(m.dur), src: SRCS.includes(m.src) ? m.src : 'url' };
    if (m.yt) o.yt = str(m.yt, 40);
    if (cid(m.cid) !== undefined) o.cid = cid(m.cid);
    return o;
  };
  const out = {};
  if (Array.isArray(j.pl)) out.pl = j.pl.filter(p => p && typeof p === 'object' && typeof p.id === 'string' && typeof p.name === 'string').slice(0, 2000).map(p => {
    const o = { id: str(p.id, 80), name: str(p.name, 200), songs: ids(p.songs) };
    if (p.folder) o.folder = true;
    if (typeof p.parent === 'string') o.parent = str(p.parent, 80);
    return o;
  });
  if (Array.isArray(j.fav)) out.fav = ids(j.fav);
  if (Array.isArray(j.recent)) out.recent = j.recent.filter(m => m && typeof m === 'object' && typeof m.id === 'string').slice(0, 60).map(m => m.local ? { id: str(m.id, 300), local: 1 } : trk(m));
  if (j.cnt && typeof j.cnt === 'object' && !Array.isArray(j.cnt)) out.cnt = Object.fromEntries(Object.entries(j.cnt).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)).slice(0, 5000));
  if (Array.isArray(j.pins)) out.pins = j.pins.filter(p => p && typeof p.r === 'string').slice(0, 200).map(p => ({ r: str(p.r, 200), name: str(p.name, 200) }));
  if (typeof j.name === 'string') out.name = j.name.slice(0, 30);
  if (j.set && typeof j.set === 'object' && !Array.isArray(j.set)) {
    out.set = {};
    for (const k of Object.keys(DEF)) {
      const v = j.set[k];
      if (typeof v !== typeof DEF[k]) continue;
      if (k === 'ap' && !['auto', 'light', 'dark'].includes(v)) continue;
      if (k === 'acc' && !/^#[0-9a-f]{6}$/i.test(v)) continue;
      out.set[k] = v;
    }
  }
  if (Array.isArray(j.songs)) out.songs = j.songs.filter(s => s && typeof s === 'object' && typeof s.id === 'string' && s.id).slice(0, 10000).map(trk);
  return out;
}
function openSettings(start) {
  let el = $('#settings'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'settings'; document.body.appendChild(el);
  let sec = start || 'playback', q = '', det = !!start;
  const L = a => a[ja ? 0 : 1];
  const tg = (k, on) => `<lg-switch data-tg="${k}"${on ? ' checked' : ''}></lg-switch>`;
  const row = (l, r, extra = '') => `<div class="srw" ${extra}><span>${l}</span><em>${r || ''}</em>${extra.includes('data-') ? `<b>${ic('chevr')}</b>` : ''}</div>`;
  const trow = (l, k, on) => `<div class="srw"><span>${l}</span>${tg(k, on)}</div>`;
  const grp = (h, body, f) => `${h ? `<div class="sgh">${h}</div>` : ''}<div class="sgp">${body}</div>${f ? `<p class="sft">${f}</p>` : ''}`;
  const btn = (l, a, red) => `<div class="srw act${red ? ' red' : ''}" data-do="${a}"><span>${l}</span></div>`;
  const ck = (l, a, on) => `<div class="srw act" data-do="${a}"><span>${l}</span>${on ? `<b class="ckm">${ic('check')}</b>` : ''}</div>`;
  const RT = [.75, 1, 1.25, 1.5, 2];
  const C = {
    profile: () => grp('', `<div class="srw"><span>${ja ? '名前' : 'Name'}</span><input class="sin2" id="nmin" value="${esc(uname)}" placeholder="${t('name')}" maxlength="30"></div>`, ja ? 'ホームの「あなたのステーション」などに表示されます。' : 'Shown in your station name on Home.'),
    playback: () => grp('', trow(ja ? '自動再生' : 'Autoplay', 'auto', ST.auto) + trow(ja ? '再生位置を記憶' : 'Remember Playback', 'resume', ST.resume), ja ? '自動再生をオンにすると、キューが終わったあと同じアーティストの曲が続けて再生されます。' : 'When the queue ends, similar songs keep playing.')
      + grp(ja ? '再生速度' : 'Playback Speed', `<lg-segmented data-seg="rate" value="${au.playbackRate}">${RT.map(r => `<button type="button" value="${r}">${r}×</button>`).join('')}</lg-segmented>`)
      + grp(ja ? 'スリープタイマー' : 'Sleep Timer', [15, 30, 45, 60].map(m => ck(m + (ja ? '分' : ' min'), 'sleep:' + m, S.sleepMode === m)).join('') + ck(ja ? 'この曲の終わりまで' : 'End of Track', 'sleep:end', S.sleepMode === 'end') + ck(ja ? 'オフ' : 'Off', 'sleep:0', !S.sleepMode)),
    sources: () => grp(ja ? '検索の既定ソース' : 'Default Search Source', [['youtube', 'YouTube', ja ? '優先・動画から再生' : 'Preferred'], ['audius', 'Audius', ja ? 'フル再生・無料' : 'Full tracks'], ['archive', 'Internet Archive', ja ? 'フル再生' : 'Full tracks'], ['commons', 'Wikimedia Commons', ja ? 'フル再生' : 'Full tracks'], ['jamendo', 'Jamendo', 'client_id'], ['itunes', 'iTunes', ja ? '30秒プレビュー' : '30s previews'], ['lib', t('library'), '']].map(([k, n, d]) => `<div class="srw act" data-do="src:${k}"><span>${n}${d ? `<small> ${d}</small>` : ''}</span>${S.src === k ? `<b class="ckm">${ic('check')}</b>` : ''}</div>`).join(''))
      + grp('YouTube Data API v3', `<div class="srw act" data-do="ytkey"><span>${ja ? 'APIキー' : 'API Key'}</span><em>${ytKey() ? '••••' + ytKey().slice(-4) : (ja ? '未設定' : 'Not set')}</em><b>${ic('chevr')}</b></div>` + (ytKey() ? btn(ja ? 'APIキーを削除' : 'Remove API Key', 'ytclr', 1) : ''), ja ? 'キーを入力すると、YouTubeの検索はAPIを優先して使います(失敗時は公開サーバーに自動で切り替え)。未入力の場合は従来どおり公開サーバーで検索します。音声の再生は、どちらの場合も公開サーバー経由です。キーはこの端末にのみ保存されます。' : 'With a key, YouTube search uses the API first and falls back to public servers. Playback always goes through public servers. The key stays on this device.')
      + grp('Jamendo', `<div class="srw act" data-do="jam"><span>client_id</span><em>${jamKey() ? (ja ? '設定済み' : 'Set') : (ja ? '未設定' : 'Not set')}</em><b>${ic('chevr')}</b></div>`, ja ? 'developer.jamendo.com で無料のclient_idを取得できます。' : 'Get a free client_id at developer.jamendo.com.'),
    appearance: () => {
      const lnk = (l, v, a) => `<div class="srw act" data-do="${a}"><span>${l}</span>${v ? `<em>${v}</em>` : ''}<b>${ic('chevr')}</b></div>`;
      const apo = k => { const on = ST.ap === 'auto' ? (effDark() === (k === 'dark')) : ST.ap === k; return `<button type="button" data-ap="${k}" class="apo"><span class="pv ${k}"><b>9:41</b><i></i><i></i></span><span class="apl">${k === 'light' ? (ja ? 'ライト' : 'Light') : (ja ? 'ダーク' : 'Dark')}</span><span class="rd${on ? ' on' : ''}">${on ? ic('check') : ''}</span></button>`; };
      const lgv = ST.blur <= 2.5 ? (ja ? 'クリア' : 'Clear') : (ja ? '色合い調整' : 'Tinted');
      return `<div class="sgh">${ja ? '外観モード' : 'Appearance'}</div>`
        + `<div class="sgp apc"><div class="apr">${apo('light')}${apo('dark')}</div>${trow(ja ? '自動' : 'Automatic', 'auto2', ST.ap === 'auto')}</div>`
        + `<p class="sft">${ja ? '“自動” では、日の出または日の入に基づいてライトとダークが切り替わります。' : 'Automatic switches between light and dark based on sunrise and sunset.'}</p>`
        + `<div class="sgp">${lnk('Liquid Glass', lgv, 'go:glass')}</div>`
        + `<p class="sft">${ja ? 'Liquid Glass は、背後のコンテンツに合わせてダイナミックに変化します。' : 'Liquid Glass changes dynamically with the content behind it.'}</p>`
        + `<div class="sgp">${lnk(ja ? 'テキストサイズを変更' : 'Change Text Size', '', 'go:display')}${trow(ja ? '文字を太くする' : 'Bold Text', 'bold', ST.bold)}</div>`
        + `<div class="sgh">${ja ? 'アクセシビリティオプション' : 'Accessibility Options'}</div>`
        + `<div class="sgp">${trow(ja ? '視差効果を減らす' : 'Reduce Parallax', 'rp', ST.rp)}</div>`
        + `<p class="sft"><button type="button" class="lnkb" data-do="go:access">${ja ? '“アクセシビリティ” でさらに表示…' : 'More in Accessibility…'}</button></p>`
        + grp(ja ? 'アクセントカラー' : 'Accent Color', `<div class="swp">${ACCS.map(c => `<button data-acc="${c}" style="background:${c}" class="${ST.acc === c ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div>`);
    },
    glass: () => `<div class="lgpv"><div class="lgim" data-lg-backdrop="img"><img class="lgbgimg" src="img/apple-park.jpg" alt=""><div class="lgbar"><lg-button class="lgc" radius="capsule" blur="${ST.blur}" refraction="${Math.round(14 * ST.refr)}" aria-label="${ja ? '並び替え' : 'Sort'}">${ic('sort')}</lg-button><lg-panel class="lgs" radius="capsule" blur="${ST.blur}" refraction="${Math.round(20 * ST.refr)}"><span class="lgsi">${ic('search')}<small>${ja ? '検索' : 'Search'}</small></span></lg-panel></div></div><div class="lgtx"><h3>${ja ? 'ようこそ Apple Park へ' : 'Welcome to Apple Park'}</h3><p>${ja ? 'カリフォルニア州クパティーノ' : 'Cupertino, California'}</p></div></div>`
      + `<lg-segmented class="lgmode" data-seg="lgmode" value="${ST.blur <= 2.5 ? 'clear' : 'tinted'}"><button type="button" value="clear">${ja ? 'クリア' : 'Clear'}</button><button type="button" value="tinted">${ja ? '色合い調整' : 'Tinted'}</button></lg-segmented>`
      + `<div class="sgp lgsl">${ic('glclear')}<lg-slider data-k="blur" min="0" max="8" step="0.1" value="${ST.blur}"></lg-slider>${ic('glfill')}</div>`
      + `<p class="sft">${ja ? '“クリア” を選択すると透明度が高くなり、“色合い調整” を選択すると不透明度が上がってコンテンツやコントロールのコントラストが強くなります。' : 'Clear makes the glass more transparent; Tinted adds opacity and raises contrast for content and controls.'}</p>`,
    display: () => grp(ja ? 'テキストサイズ' : 'Text Size', `<div class="srw srs"><small style="font-size:14px">A</small><lg-slider data-k="fs" min="0.85" max="1.3" step="0.05" value="${ST.fs || 1}"></lg-slider><small style="font-size:24px">A</small></div>`, ja ? 'アプリ全体の文字の大きさを調整します。' : 'Adjusts text size across the app.') + grp('', trow(ja ? '文字を太くする' : 'Bold Text', 'bold', ST.bold)),
    access: () => grp('Liquid Glass', trow(ja ? '背景の屈折効果' : 'Edge Refraction', 'glass', glassOn()) + `<div class="srw srs"><span>${ja ? '屈折の強さ' : 'Strength'}</span><lg-slider data-k="refr" min="0" max="2" step="0.05" value="${ST.refr}"></lg-slider></div><div class="srw srs"><span>${ja ? '色合い' : 'Tint'}</span><lg-slider data-k="lg" min="0" max="1" step="0.01" value="${ST.lg}"></lg-slider></div>`, ja ? 'ガラス効果の屈折の強さと色合いを調整します。' : 'Adjust the refraction strength and tint of the glass effect.') + grp(ja ? '視覚' : 'Vision', trow(ja ? '視差効果を減らす' : 'Reduce Parallax', 'rp', ST.rp) + trow(ja ? 'モーションを減らす' : 'Reduce Motion', 'rm', ST.rm) + trow(ja ? '透明度を下げる(屈折オフ)' : 'Reduce Transparency', 'glassoff', !glassOn()), ja ? '“モーションを減らす” はアニメーションを最小限にします。' : 'Reduce Motion minimizes animations.'),
    library: () => grp(ja ? 'ライブラリ' : 'Library', row(ja ? '曲' : 'Songs', String(allSongs().length)) + row(ja ? 'お気に入り' : 'Favorites', String(favs.size)) + row(ja ? 'プレイリスト' : 'Playlists', String(playlists.length)) + row(ja ? '再生履歴' : 'History', String(recent.length)))
      + grp(ja ? 'データ' : 'Data', btn(ja ? '再生履歴を消去' : 'Clear Play History', 'clrrecent', 1) + btn(ja ? '再生回数をリセット' : 'Reset Play Counts', 'clrcnt', 1) + btn(ja ? '検索履歴を消去' : 'Clear Search History', 'clrhist', 1) + btn(ja ? 'キャッシュを消去' : 'Clear Cache', 'clrcache', 1))
      + grp(ja ? 'バックアップ' : 'Backup', btn(ja ? 'プレイリストと設定を書き出す' : 'Export Playlists & Settings', 'bkexp') + btn(ja ? 'バックアップを読み込む' : 'Import Backup', 'bkimp'), ja ? '曲のファイル本体は含まれません。プレイリスト、お気に入り、履歴、設定が対象です。' : 'Audio files are not included.'),
    log: () => grp('', `<div class="logbox" id="logbox">${DLOG.length ? esc(DLOG.slice().reverse().join('\n')) : (ja ? 'ログはまだありません' : 'No logs yet')}</div>`, ja ? '再生できないときの原因(エラーコード・接続先)が記録されます。コピーして共有できます。' : 'Records why playback failed.') + grp('', btn(ja ? 'ログをコピー' : 'Copy Logs', 'logcopy') + btn(ja ? 'ログを消去' : 'Clear Logs', 'logclr', 1)),
    about: () => `<div class="sgp aboutc"><div class="aico">${ic('note')}</div><b>Music</b><small>iPadOS Music PWA · ${APP_VERSION}</small></div>` + grp('', row(ja ? 'バージョン' : 'Version', APP_VERSION) + row(ja ? '表示モード' : 'Display Mode', matchMedia('(display-mode: standalone)').matches ? 'PWA' : 'Browser') + row(ja ? '言語' : 'Language', ja ? '日本語' : 'English') + row(ja ? 'ガラス効果' : 'Glass', glassOn() ? (ja ? 'オン' : 'On') : (ja ? 'オフ' : 'Off'))) + `<p class="sft">${ja ? '音楽は YouTube / Audius / Internet Archive / Wikimedia Commons / Jamendo / iTunes から取得します。' : 'Music comes from YouTube, Audius, Internet Archive, Wikimedia Commons, Jamendo and iTunes.'}</p>`,
  };
  const title = id => id === 'profile' ? (ja ? 'プロフィール' : 'Profile') : L(SECS.flat().find(s => s[0] === id)[3]);
  const left = () => {
    const ql = q.toLowerCase();
    const showProf = !ql || (uname || t('name')).toLowerCase().includes(ql) || (ja ? 'プロフィール' : 'profile').includes(ql);
    const g = SECS.map(gr => gr.filter(s => !ql || L(s[3]).toLowerCase().includes(ql))).filter(gr => gr.length);
    if (!showProf && !g.length) return `<p class="sft">${ja ? '該当なし' : 'No results'}</p>`;
    return (showProf ? `<button class="sprof${sec === 'profile' ? ' on' : ''}" data-sec="profile"><span class="avatar">${ic('person')}</span><span><b>${esc(uname || t('name'))}</b><small>${ja ? 'プロフィールを編集' : 'Edit profile'}</small></span></button>` : '')
      + g.map(gr => `<div class="slg">${gr.map(s => `<button class="sli${sec === s[0] ? ' on' : ''}" data-sec="${s[0]}"><span class="sico" style="--g:${s[2]}">${ic(s[1])}</span><span>${L(s[3])}</span></button>`).join('')}</div>`).join('');
  };
  const draw = keep => {
    const sc = keep ? $('.srb', el)?.scrollTop : 0;
    el.className = (el.classList.contains('show') ? 'show ' : '') + (det ? 'det' : '');
    el.innerHTML = `<div class="sw"><aside class="sl"><div class="slh"><lg-panel class="sfieldp" radius="capsule" blur="3"><label class="sfield">${ic('search')}<input id="sq" type="search" placeholder="${ja ? '検索' : 'Search'}" value="${esc(q)}" autocomplete="off">${ic('mic')}</label></lg-panel><lg-button class="sx2" radius="capsule" data-sb="close" aria-label="Close">${ic('xmark')}</lg-button></div><div class="slb">${left()}</div></aside>
      <section class="sr"><div class="sbar"><lg-button class="sback" radius="capsule" data-sb="back" aria-label="Back">${ic('chevl')}</lg-button><h1>${title(sec)}</h1><lg-button class="sx" radius="capsule" data-sb="close" aria-label="Close">${ic('xmark')}</lg-button></div><div class="srb sbody">${C[sec]()}</div></section></div>`;
    if (keep && sc) $('.srb', el).scrollTop = sc;
    if (q) { const i = $('#sq', el); i.focus(); i.setSelectionRange(q.length, q.length); }
  };
  const syncGlassPreview = () => {
    const p = $('.lgs', el), b = $('.lgc', el), seg = $('[data-seg=lgmode]', el);
    p?.setOptics?.({ blur: ST.blur, refraction: Math.round(20 * ST.refr) });
    b?.setOptics?.({ blur: ST.blur, refraction: Math.round(14 * ST.refr) });
    if (seg) {
      const want = ST.blur <= 2.5 ? 'clear' : 'tinted';
      if (seg.value !== want) seg.value = want;
    }
  };
  draw(); requestAnimationFrame(() => el.classList.add('show'));
  const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 380); };
  const save = (rebuild) => { LS.set('set', ST); applySettings(rebuild); applyExtra(); };
  el.addEventListener('input', e => {
    const r = e.target.closest('lg-slider[data-k]');
    if (r) {
      ST[r.dataset.k] = +e.target.value;
      LS.set('set', ST);
      applySettings(r.dataset.k === 'refr' || r.dataset.k === 'blur');
      applyExtra();
      if (r.dataset.k === 'blur') syncGlassPreview();
      return;
    }
    if (e.target.id === 'nmin') { uname = e.target.value; LS.set('name', uname); const b = $('.sprof b', el); if (b) b.textContent = uname || t('name'); renderSidebar(); return; }
    if (e.target.id === 'sq') { q = e.target.value; $('.slb', el).innerHTML = left(); }
  });
  el.addEventListener('change', e => {
    const seg = e.target.closest?.('lg-segmented[data-seg]');
    if (seg) {
      const val = e.detail?.value ?? seg.value;
      if (seg.dataset.seg === 'rate') {
        const r = +val; au.defaultPlaybackRate = r; au.playbackRate = r; au.preservesPitch = true;
      } else if (seg.dataset.seg === 'lgmode') {
        ST.blur = val === 'clear' ? 1.2 : 5.2;
        const sl = $('lg-slider[data-k=blur]', el);
        if (sl) sl.value = ST.blur;
        save(true);
        syncGlassPreview();
      }
      return;
    }
    const sw = e.target.closest?.('lg-switch[data-tg]'); if (!sw) return;
    const k = sw.dataset.tg, on = sw.checked;
    if (k === 'auto') { ST.auto = on ? 1 : 0; P.auto = !!ST.auto; save(); return; }
    if (k === 'auto2') {
      ST.ap = on ? 'auto' : (effDark() ? 'dark' : 'light');
      save(true);
      const isDk = effDark();
      $$('.apo', el).forEach(b => {
        const active = b.dataset.ap === (isDk ? 'dark' : 'light');
        const rd = $('.rd', b);
        if (rd) { rd.classList.toggle('on', active); rd.innerHTML = active ? ic('check') : ''; }
      });
      return;
    }
    if (k === 'glass' || k === 'glassoff') {
      const wantOn = k === 'glass' ? on : !on;
      if (wantOn !== glassOn()) glassItem().act();
      const sib = $(`lg-switch[data-tg=${k === 'glass' ? 'glassoff' : 'glass'}]`, el);
      if (sib) sib.checked = k === 'glass' ? !wantOn : wantOn;
      save(true);
      return;
    }
    ST[k] = on ? 1 : 0; save(); applyExtra();
  });
  el.addEventListener('click', async e => {
    const t0 = e.target;
    const sb = t0.closest('[data-sb]'); if (sb) { if (sb.dataset.sb === 'back') { det = false; draw(); } else close(); return; }
    const sc = t0.closest('[data-sec]'); if (sc) { sec = sc.dataset.sec; det = true; draw(); return; }
    const ap = t0.closest('[data-ap]'); if (ap) { ST.ap = ap.dataset.ap; save(true); draw(true); return; }
    const ac = t0.closest('[data-acc]'); if (ac) { ST.acc = ac.dataset.acc; save(); draw(true); return; }
    const d = t0.closest('[data-do]'); if (!d) return; const [a, v] = d.dataset.do.split(':');
    if (a === 'go') { det = true; sec = v; draw(); return; }
    if (a === 'sleep') {
      if (v === 'end') { clearTimeout(sleepT); S.sleepEnd = true; S.sleepMode = 'end'; toast(ja ? 'この曲の終わりで停止' : 'Stops at end of track'); }
      else { const mins = +v; S.sleepMode = mins; setSleep(mins * 60); }
      $$('.srw[data-do^="sleep:"]', el).forEach(rowEl => {
        const on = rowEl.dataset.do === `sleep:${v}`;
        let ckm = $('.ckm', rowEl);
        if (on && !ckm) rowEl.insertAdjacentHTML('beforeend', `<b class="ckm">${ic('check')}</b>`);
        else if (!on && ckm) ckm.remove();
      });
      return;
    }
    if (a === 'src') { S.src = v; LS.set('src', v); if (v !== 'lib') S.on = v; }
    else if (a === 'ytkey') { const k = await ask('YouTube Data API v3', ja ? 'APIキー(AIza…)' : 'API key (AIza…)', ytKey()); if (k) LS.set('ytkey', k.trim()); }
    else if (a === 'ytclr') { LS.set('ytkey', ''); toast(ja ? '削除しました' : 'Removed'); }
    else if (a === 'jam') { const k = await ask('Jamendo client_id', 'client_id', jamKey()); if (k) LS.set('jamendo', k); }
    else if (a === 'logcopy') { const tx = DLOG.join('\n') + '\n' + navigator.userAgent; try { await navigator.clipboard.writeText(tx); toast(ja ? 'コピーしました' : 'Copied'); } catch { const ta = document.createElement('textarea'); ta.value = tx; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(ja ? 'コピーしました' : 'Copied'); } catch {} ta.remove(); } }
    else if (a === 'logclr') { DLOG.length = 0; }
    else if (a === 'clrrecent') { recent = []; LS.set('recent', recent); toast(ja ? '消去しました' : 'Cleared'); }
    else if (a === 'clrcnt') { cnt = {}; LS.set('cnt', cnt); toast(ja ? 'リセットしました' : 'Reset'); }
    else if (a === 'clrhist') { shist = []; LS.set('shist', shist); toast(ja ? '消去しました' : 'Cleared'); }
    else if (a === 'bkexp') {
      const data = { v: 1, pl: playlists, fav: [...favs], recent, cnt, pins, name: uname, set: ST, songs: [...lib.values()].filter(x => !x.blob).map(slim) };
      const u = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), l = document.createElement('a');
      l.href = u; l.download = 'music-backup.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    }
    else if (a === 'bkimp') {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.onchange = async () => { try { const j = cleanBackup(JSON.parse(await inp.files[0].text())); if (!j) throw 0; if (j.pl) playlists = j.pl; if (j.fav) favs = new Set(j.fav); if (j.recent) recent = j.recent; if (j.cnt) cnt = j.cnt; if (j.pins) pins = j.pins; if (j.name != null) { uname = j.name; LS.set('name', uname); } if (j.set) { Object.assign(ST, j.set); LS.set('set', ST); applySettings(true); applyExtra(); } for (const s of j.songs || []) if (!lib.has(s.id)) { s.added = s.added || Date.now(); lib.set(s.id, s); await idb.put(s); } saveAll(); LS.set('cnt', cnt); renderSidebar(); render(); toast(ja ? '読み込みました' : 'Imported'); } catch { toast(t('err')); } };
      inp.click();
    }
    else if (a === 'clrcache') { try { for (const k of await caches.keys()) await caches.delete(k); } catch {} toast(ja ? 'キャッシュを消去しました' : 'Cache cleared'); }
    draw(true);
  });
}

/* ============ 歌詞(LRCLIB) / 再生速度 / スリープタイマー ============ */
const lyc = new Map(); let lyLines = null, lyIdx = -1;
function parseLrc(x) { if (!x) return null; const out = []; for (const line of x.split('\n')) { const m = /^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/.exec(line.trim()); if (m) out.push({ t: +m[1] * 60 + +m[2], x: m[3].trim() }); } return out.length ? out : null; }
function lyCands(tr) {
  const clean = s => (s || '').replace(/［([^］]*)］/g, '[$1]').replace(/（([^）]*)）/g, '($1)').replace(/[【\[(（][^】\])）]*(official|mv|music video|lyric|audio|ver\.?|version|full|hd|4k|公式|歌詞|フル|オリジナル|short|cover|歌ってみた)[^】\])）]*[】\])）]/gi, ' ')
    .replace(/\b(official( music)? video|official audio|lyric video|music video|M\/V|MV|full ver\.?|full version)\b/gi, ' ').replace(/\s*(feat\.?|ft\.?)\s.*$/i, ' ').replace(/[\[(【]\s*[\])】]/g, ' ').replace(/\s+/g, ' ').trim();
  const ch = (tr.artist || '').replace(/ - Topic$/i, '').replace(/\s*(VEVO|Official( Channel)?|公式チャンネル|公式|チャンネル)\s*$/gi, '').trim();
  let t0 = tr.title || '', out = [];
  const q = /[「『“"]([^」』”"]{1,60})[」』”"]/.exec(t0); const pre = q ? t0.slice(0, q.index).replace(/[【\[(（][^】\])）]*[】\])）]/g, '').trim() : '';
  if (q) { out.push([q[1].trim(), pre || ch]); if (pre) out.push([q[1].trim(), ch]); }
  const c = clean(t0), sp = c.split(/\s+[-–—/／|｜]\s+/);
  if (sp.length >= 2) { out.push([sp[1].trim(), sp[0].trim()]); out.push([sp[0].trim(), sp[1].trim()]); }
  out.push([c, ch]); out.push([c, '']);
  const seen = new Set(); return out.filter(([a, b]) => a && !seen.has(a + '|' + b) && seen.add(a + '|' + b)).slice(0, 6);
}
async function fetchLyrics(tr) {
  if (lyc.has(tr.id)) return lyc.get(tr.id);
  const yt = tr.src === 'youtube', J = async u => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch { return null; } };
  const pick = (arr, d) => { arr = (arr || []).filter(x => x && (x.syncedLyrics || x.plainLyrics) && (!d || !x.duration || Math.abs(x.duration - d) <= Math.max(6, d * 0.03))); if (!arr.length) return null; if (d) arr.sort((p, q) => Math.abs((p.duration || 0) - d) - Math.abs((q.duration || 0) - d)); const s = arr.filter(x => x.syncedLyrics); return s[0] || arr[0]; };
  let res = null;
  const base = [[tr.title, tr.artist]]; const cands = yt ? lyCands(tr) : base;
  for (const [t0, ar] of cands) {
    const q = `track_name=${encodeURIComponent(t0)}${ar ? '&artist_name=' + encodeURIComponent(ar) : ''}`;
    if (!yt) {
      let r = await J(`https://lrclib.net/api/get?${q}${tr.album ? '&album_name=' + encodeURIComponent(tr.album) : ''}${tr.dur && tr.src !== 'itunes' ? '&duration=' + Math.round(tr.dur) : ''}`);
      if (r && (r.syncedLyrics || r.plainLyrics) && (!tr.dur || !r.duration || Math.abs(r.duration - tr.dur) <= Math.max(6, tr.dur * 0.03))) { res = r; break; }
    }
    res = pick(await J(`https://lrclib.net/api/search?${q}`), tr.dur); if (res) break;
    res = pick(await J(`https://lrclib.net/api/search?q=${encodeURIComponent((ar ? ar + ' ' : '') + t0)}`), tr.dur); if (res) break;
  }
  const out = res ? (() => { let sy = parseLrc(res.syncedLyrics); if (sy && tr.dur && sy[sy.length - 1].t > tr.dur + 10) sy = null; return { synced: sy, plain: res.plainLyrics || '' }; })() : null;
  lyc.set(tr.id, out); return out;
}
let lyUser = 0;
function lyBuild() {
  const w = $('.lyw', np); if (!w || !lyLines) return;
  const rows2 = $$('.lyl', w), D = au.duration || 0;
  rows2.forEach((r, k) => { if (r.textContent.trim() === '♪') { r.classList.add('lyd'); r.innerHTML = '<i></i><i></i><i></i>'; r.dataset.e = lyLines[k + 1] ? lyLines[k + 1].t : (D || lyLines[k].t + 8); } });
  if (lyLines[0] && lyLines[0].t > 6) { const d = document.createElement('div'); d.className = 'lyl lyd'; d.dataset.t = 0; d.dataset.e = lyLines[0].t; d.innerHTML = '<i></i><i></i><i></i>'; w.prepend(d); lyLines.unshift({ t: 0, x: '♪' }); }
  const p = $('.nppanel', np);
  if (!p._ly) { p._ly = 1; ['touchstart', 'wheel', 'pointerdown'].forEach(ev => p.addEventListener(ev, () => { lyUser = Date.now(); }, { passive: true })); }
}
const lyOff = tr => tr ? +((LS.get('lyoff', {}))[tr.id] || 0) : 0;
function lyricSync(force) {
  if (!lyLines || !np.classList.contains('mode-lyrics')) return;
  const dots = $$('.lyl.lyd.on', np);
  if (dots.length) { const c = au.currentTime, d = dots[0], s = +d.dataset.t || 0, e = +d.dataset.e || s + 6; d.style.setProperty('--g', Math.max(0, Math.min(1, (c - s) / Math.max(1, e - s - .6)))); }
  const c = au.currentTime + .25 + lyOff(cur()); let i = -1;
  for (let k = 0; k < lyLines.length; k++) { if (lyLines[k].t <= c) i = k; else break; }
  if (i === lyIdx && !force) return; lyIdx = i;
  const panel = $('.nppanel', np), rows2 = $$('.lyl', panel);
  rows2.forEach((r, k) => { r.classList.toggle('on', k === i); r.classList.toggle('past', k < i); r.style.setProperty('--d', Math.min(4, Math.abs(k - Math.max(i, 0)))); });
  const a = rows2[i]; if (a && Date.now() - lyUser > 3500) panel.scrollTo({ top: a.offsetTop - panel.clientHeight / 2 + a.offsetHeight / 2, behavior: 'smooth' });
}

/* ---- 再生デバイス表示 / クロスフェード ---- */
let DEVN = '', DEVBT = false, DEVAP = false;
const selfName = () => /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? (ja ? 'このiPad' : 'This iPad') : /iPhone|iPod/.test(navigator.userAgent) ? (ja ? 'このiPhone' : 'This iPhone') : /Android/.test(navigator.userAgent) ? (ja ? 'このスマートフォン' : 'This Phone') : (ja ? 'このコンピュータ' : 'This Computer');
async function devScan() {
  try {
    const md = navigator.mediaDevices; if (!md || !md.enumerateDevices) return;
    const ds = (await md.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.label);
    const d = ds.find(d => d.deviceId === 'default') || ds[0];
    if (d) { const n = d.label.replace(/^(Default|既定)\s*[-–]\s*/i, ''); DEVN = /speaker|スピーカー|built-in|内蔵/i.test(n) ? '' : n; DEVBT = /bluetooth|buds|pods|headphone|headset|ヘッドホン|イヤホン|wh-|wf-/i.test(n); }
  } catch {}
  devUI();
}
function devUI() {
  const el = $('#npdev', np); if (!el) return;
  const name = DEVAP ? 'AirPlay' : (DEVN || selfName());
  el.textContent = name;
  const i = $('.rti', np); const want = (DEVBT || DEVAP) ? (DEVAP ? 'airplay' : 'spkbt') : 'airaudio';
  if (i && i.dataset.k !== want) { i.dataset.k = want; i.innerHTML = ic(want); }
}
try { au.addEventListener('webkitcurrentplaybacktargetiswirelesschanged', () => { DEVAP = !!au.webkitCurrentPlaybackTargetIsWireless; devUI(); }); navigator.mediaDevices && navigator.mediaDevices.addEventListener && navigator.mediaDevices.addEventListener('devicechange', devScan); } catch {}
async function routePick() {
  if (au.webkitShowPlaybackTargetPicker) { au.webkitShowPlaybackTargetPicker(); return; }
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.selectAudioOutput && au.setSinkId) { const d = await navigator.mediaDevices.selectAudioOutput(); await au.setSinkId(d.deviceId); DEVN = d.label; DEVBT = /bluetooth|buds|pods|headphone|ヘッドホン/i.test(d.label); devUI(); return; }
  } catch { return; }
  toast(ja ? 'この環境では出力先を切り替えられません(iOSの場合はコントロールセンターから)' : 'Output switching is not available here', 3200);
}
devScan();
function xfTick() {
  if (!P.xf) return;
  const d = au.duration, c = au.currentTime; if (!isFinite(d) || d < 12) return;
  let f = 1; if (d - c < 3.5) f = Math.max(.12, (d - c) / 3.5); else if (c < 3) f = Math.max(.25, c / 3);
  au.volume = Math.min(1, +vol.value * f);
}
const RATES = [.75, 1, 1.25, 1.5, 2];
const speedItem = () => ({ label: (ja ? '再生速度: ' : 'Speed: ') + au.playbackRate + '×', icon: 'clock', sub: RATES.map(r => ({ label: r + '×' + (au.playbackRate === r ? ' ✓' : ''), icon: 'play', act: () => { au.defaultPlaybackRate = r; au.playbackRate = r; au.preservesPitch = true; toast((ja ? '再生速度 ' : 'Speed ') + r + '×'); } })) });
const fmtLyOff = v => (v > 0 ? '+' : '') + v.toFixed(1) + 's';
function adjLyOff(tr, delta, reset = false) {
  if (!tr) return;
  const o = LS.get('lyoff', {});
  const v = reset ? 0 : Math.round((lyOff(tr) + delta) * 10) / 10;
  if (v) o[tr.id] = v; else delete o[tr.id];
  LS.set('lyoff', o);
  lyricSync(true);
  toast((ja ? '歌詞タイミング: ' : 'Lyrics timing: ') + fmtLyOff(v));
}
const lyricOffsetItem = tr => ({
  label: ja ? '歌詞のタイミング補正' : 'Lyrics Timing',
  note: fmtLyOff(lyOff(tr)),
  icon: 'clock',
  sub: [
    { label: '−1.0s', icon: 'clock', act: () => adjLyOff(tr, -1.0) },
    { label: '−0.5s', icon: 'clock', act: () => adjLyOff(tr, -0.5) },
    { label: '−0.2s', icon: 'clock', act: () => adjLyOff(tr, -0.2) },
    { label: '+0.2s', icon: 'clock', act: () => adjLyOff(tr, 0.2) },
    { label: '+0.5s', icon: 'clock', act: () => adjLyOff(tr, 0.5) },
    { label: '+1.0s', icon: 'clock', act: () => adjLyOff(tr, 1.0) },
    '-',
    { label: ja ? 'リセット (0.0s)' : 'Reset (0.0s)', icon: 'xmark', act: () => adjLyOff(tr, 0, true) },
  ],
});
let sleepT = 0;
function fadePause() { const v = au.volume; let i = 0; const iv = setInterval(() => { i++; au.volume = Math.max(0, v * (1 - i / 30)); if (i >= 30) { clearInterval(iv); S.sleepMode = 0; wantPlay = false; au.pause(); au.volume = v; } }, 100); }
function setSleep(sec) { clearTimeout(sleepT); S.sleepEnd = false; if (!sec) return toast(ja ? 'スリープタイマー オフ' : 'Sleep timer off'); toast((ja ? 'スリープタイマー ' : 'Sleep timer ') + Math.round(sec / 60) + (ja ? '分' : ' min')); sleepT = setTimeout(fadePause, sec * 1000); }
const sleepItem = () => ({ label: ja ? 'スリープタイマー' : 'Sleep Timer', icon: 'clock', sub: [15, 30, 45, 60].map(m => ({ label: m + (ja ? '分' : ' min'), icon: 'clock', act: () => { S.sleepMode = m; setSleep(m * 60); } })).concat([{ label: ja ? 'この曲の終わりまで' : 'End of Track', icon: 'clock', act: () => { clearTimeout(sleepT); S.sleepEnd = true; S.sleepMode = 'end'; toast(ja ? 'この曲の後に停止します' : 'Will stop after this track'); } }, { label: ja ? 'オフ' : 'Off', icon: 'xmark', act: () => { S.sleepMode = 0; setSleep(0); } }]) });

/* ============ Liquid Glass 背景屈折エンジン (liquid-glass.js createGlass 統合) ============ */
const RF = [];
let rfRaf = 0, rfUntil = 0, rfT = 0;
const glassOn = () => LS.get('rf', 'on') !== 'off';
const glassItem = () => ({
  label: (ja ? 'ガラスの屈折効果: ' : 'Glass refraction: ') + (glassOn() ? (ja ? 'オン' : 'On') : (ja ? 'オフ' : 'Off')),
  icon: glassOn() ? 'check' : 'xmark',
  act: () => {
    const next = !glassOn();
    LS.set('rf', next ? 'on' : 'off');
    document.body.classList.toggle('rf-off', !next);
    updateGlassOptics();
    if (next && engine !== 'blink') rfClone();
    toast(next ? (ja ? '屈折効果 オン' : 'Refraction on') : (ja ? '屈折効果 オフ' : 'Refraction off'));
  },
});

function glassOpticsFor(r) {
  const on = glassOn();
  const h = r.el.offsetHeight || 58;
  const radius = Math.min(parseFloat(getComputedStyle(r.el).borderRadius) || 28, h / 2);
  return {
    hidden: !on,
    radius,
    refraction: Math.round((r.capsule ? 22 : 16) * ST.refr),
    bezel: r.capsule ? .52 : .38,
    curvature: 4,
    ior: 1.5,
    chroma: engine === 'blink' ? 0 : .12,
    blur: Math.max(0, ST.blur * .9),
    saturate: 1.65,
    brightness: 1.05,
    specular: .65,
    specularWidth: 2,
  };
}

function updateGlassOptics() {
  RF.forEach(r => r.glass?.update(glassOpticsFor(r)));
}

function rfClone() {
  if (!glassOn() || engine === 'blink') return;
  const page = $('#main .page'); if (!page) return;
  RF.forEach(r => {
    if (!r.rfc) return;
    const c = page.cloneNode(true); c.removeAttribute('id'); $$('[id]', c).forEach(e => e.removeAttribute('id')); c.setAttribute('aria-hidden', 'true');
    r.rfc.replaceChildren(c);
  });
  rfKick();
}
function posIn(el) { let x = 0, y = 0, e = el; const app = $('#app'); while (e && e !== app) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y }; }
function rfUpdate() {
  rfRaf = 0; if (!glassOn() || engine === 'blink') return;
  const mr = main.getBoundingClientRect(), cs = getComputedStyle(main);
  RF.forEach(r => {
    if (!r.rfc || !r.el.offsetWidth) return;
    const p = posIn(r.el);
    r.rfc.style.width = main.clientWidth + 'px'; r.rfc.style.padding = cs.padding;
    r.rfc.style.transform = `translate(${(mr.left - p.x).toFixed(1)}px,${(mr.top - main.scrollTop - p.y).toFixed(1)}px)`;
  });
  if (performance.now() < rfUntil) rfRaf = requestAnimationFrame(rfUpdate);
}
function rfKick(ms = 0) {
  if (engine === 'blink') return;
  rfUntil = Math.max(rfUntil, performance.now() + ms);
  if (!rfRaf) rfRaf = requestAnimationFrame(rfUpdate);
}
function rfAttach(el, capsule = true, cloneOnly = false) {
  if (!el) return;
  if (engine === 'blink') {
    if (cloneOnly) return;
    const bg = document.createElement('span');
    bg.className = 'lg-lens-bg'; bg.setAttribute('aria-hidden', 'true');
    el.classList.add('rf', 'rf-bd'); el.prepend(bg);
    const rec = { el, capsule, glass: null };
    rec.glass = createGlass(bg, { mode: 'backdrop', fit: true, clip: true, ...glassOpticsFor(rec) });
    RF.push(rec);
    return;
  }
  if (isIOS) {
    const rfm = document.createElement('div');
    rfm.className = 'rfm'; rfm.innerHTML = '<div class="rf-warp"><div class="rfc"></div></div>';
    const ca = document.createElement('span');
    ca.className = 'rfm-ca'; ca.setAttribute('aria-hidden', 'true');
    el.classList.add('rf', 'rf-wk'); el.prepend(rfm); el.append(ca);
    RF.push({ el, capsule, rfm, rfc: rfm.firstChild.firstChild, ca, glass: null });
    return;
  }
  const rfm = document.createElement('div');
  rfm.className = 'rfm'; rfm.innerHTML = '<div class="rfc"></div>';
  el.classList.add('rf', 'rf-svg'); el.prepend(rfm);
  const rec = { el, capsule, rfm, rfc: rfm.firstChild, glass: null };
  rec.glass = createGlass(rfm, { fit: true, ...glassOpticsFor(rec) });
  RF.push(rec);
}
function rfInit() {
  document.body.classList.toggle('rf-off', !glassOn());
  buildPhone();
  rfAttach(mini, true);
  rfAttach($('#topbar .tbar'), true);
  rfAttach($('#ptab .ptbar'), true);
  rfAttach($('#ptab .ps'), true);
  if (engine === 'blink') {
    rfAttach($('#sbopen'), true);
    $$('#topbar .tright .ib').forEach(b => rfAttach(b, true));
    rfAttach($('#menu'), false);
    rfAttach($('#toast'), true);
    return;
  }
  new MutationObserver(() => { clearTimeout(rfT); rfT = setTimeout(rfClone, 90); }).observe(main, { childList: true, subtree: true, characterData: true });
  main.addEventListener('scroll', () => rfKick(), { passive: true });
  addEventListener('resize', () => rfKick(300));
  rfClone(); rfKick(900);
}

/* ============ 起動 ============ */
(async function init() {
  applySettings(); applyExtra();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => applyAppearance(ST.ap));
  setSB(S.sb);
  buildTop(); applyMode(true); applyPhone(); rfInit();
  await idb.init();
  (await idb.all()).forEach(x => lib.set(x.id, x));
  renderSidebar(); render(); ui();
  try { if (ST.resume) restoreResume(); } catch {}
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg2 => {
      const check = () => reg2.update().catch(() => {});
      check(); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    }).catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();

/* ============ 安定化・キーボード・ジェスチャー ============ */
(() => {
  let stallT = 0;
  const clearStall = () => { clearTimeout(stallT); stallT = 0; };
  const armStall = () => {
    if (stallT || au.paused || YTB.on) return;
    stallT = setTimeout(() => {
      stallT = 0; const c = cur(); if (!c || au.paused || YTB.on || !au.src) return;
      c._stall = (c._stall || 0) + 1; if (c._stall > 2) { dlog('ERR', 'stalled', c.title); return; }
      const t0 = au.currentTime, src = au.src; dlog('WARN', 'stalled, reloading', c.title, t0);
      au.src = src; au.load(); au.addEventListener('loadedmetadata', () => { try { au.currentTime = t0; } catch {} au.play().catch(() => {}); }, { once: true });
    }, 8000);
  };
  ['waiting', 'stalled'].forEach(e => au.addEventListener(e, armStall));
  ['playing', 'pause', 'ended', 'emptied'].forEach(e => au.addEventListener(e, clearStall));
  au.addEventListener('loadstart', () => { const c = cur(); if (c) c._stall = 0; });
  addEventListener('offline', () => toast(ja ? 'オフラインです(保存した曲は再生できます)' : 'You are offline (saved songs still play)', 3000));
  addEventListener('online', () => { toast(ja ? 'オンラインに戻りました' : 'Back online', 1800); if (wantPlay && au.paused && !au._userPaused && cur() && !cur().blob) au.play().catch(() => {}); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (menuEl.classList.contains('show')) { closeMenu(); return; }
      const m = $('#modal'); if (m.classList.contains('show')) { m.classList.remove('show'); return; }
      const st = $('#settings'); if (st) { st.classList.remove('show'); setTimeout(() => st.remove(), 380); return; }
      const ac = $('#acct'); if (ac) { ac.classList.remove('show'); setTimeout(() => ac.remove(), 420); return; }
      if (np.classList.contains('open')) { closeNP(); return; }
    }
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') {
      if (e.target.closest && e.target.closest('button,a,select,[role=radio],[role=menuitem],lg-switch,lg-slider,lg-button')) return;
      e.preventDefault(); toggle();
    }
    else if (e.key === 'ArrowRight') { if (e.shiftKey) next(); else if (isFinite(au.duration)) au.currentTime = Math.min(au.duration, au.currentTime + 10); }
    else if (e.key === 'ArrowLeft') { if (e.shiftKey) prev(); else au.currentTime = Math.max(0, au.currentTime - 10); }
    else if (e.key === 'ArrowUp') { vol.value = Math.min(1, +vol.value + .05); vol.dispatchEvent(new Event('input')); }
    else if (e.key === 'ArrowDown') { vol.value = Math.max(0, +vol.value - .05); vol.dispatchEvent(new Event('input')); }
    else if (e.key === 'l' || e.key === 'L') { if (cur()) { openNP(); npMode('lyrics'); } }
  });

  const q = np.querySelector('.nppanel');
  if (q) new MutationObserver(() => { if (np.classList.contains('mode-queue') && !q.querySelector('.tr') && !q.querySelector('.qempty')) q.insertAdjacentHTML('beforeend', `<div class="ly qempty">${ja ? 'このキューにはミュージックがありません。' : 'There is no music in this queue.'}</div>`); }).observe(q, { childList: true });

  const trOf = el => { const l = S.lists[el.dataset.l]; return l ? l[+el.dataset.i] : null; };
  let g = null, suppress = 0;
  const clear = () => { if (g) { clearTimeout(g.lp); if (g.el) { g.el.style.transition = 'transform .4s var(--spring)'; g.el.style.transform = ''; g.el.classList.remove('swr', 'swl'); } } g = null; };
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return clear();
    const el = e.target.closest('.tr[data-tid]'), tile2 = !el && e.target.closest('[data-act=play][data-l]');
    const t0 = e.touches[0], tg = el || tile2; if (!tg || e.target.closest('button,input')) return;
    g = { el, tg, x: t0.clientX, y: t0.clientY, mode: 0, dx: 0 };
    g.lp = setTimeout(() => { const tr = trOf(tg); if (g && g.mode === 0 && tr) { g.mode = 3; suppress = Date.now(); try { navigator.vibrate && navigator.vibrate(12); } catch {} trackMenu(tr, Math.min(g.x, innerWidth - 300), g.y, null, false); } }, 480);
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!g) return; const t0 = e.touches[0], dx = t0.clientX - g.x, dy = t0.clientY - g.y;
    if (g.mode === 0) {
      if (Math.abs(dy) > 9 || (Math.abs(dx) > 9 && !g.el)) { clearTimeout(g.lp); if (Math.abs(dy) > 9) { g = null; } return; }
      if (g.el && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.6 && !np.classList.contains('open')) { g.mode = 1; clearTimeout(g.lp); g.el.style.transition = 'none'; }
      return;
    }
    if (g.mode === 1) { e.cancelable && e.preventDefault(); g.dx = dx; g.el.style.transform = `translateX(${dx * .6}px)`; g.el.classList.toggle('swr', dx > 80); g.el.classList.toggle('swl', dx < -80); }
  }, { passive: false });
  document.addEventListener('touchend', () => {
    if (!g) return;
    if (g.mode === 1) {
      suppress = Date.now(); const tr = trOf(g.el), dx = g.dx;
      if (tr && dx > 80) { P.q.splice(P.i + 1, 0, resolve(tr)); if (P.i < 0) { P.i = 0; load(); } toast(ja ? '次に再生に追加しました' : 'Added to Play Next', 1500); }
      else if (tr && dx < -80) {
        const willFav = !favs.has(resolve(tr).id);
        toggleFav(tr);
        toast(willFav ? (ja ? 'お気に入りに追加しました' : 'Added to Favorites') : (ja ? 'お気に入りを解除しました' : 'Removed from Favorites'), 1500);
      }
    }
    clear();
  }, { passive: true });
  document.addEventListener('touchcancel', clear, { passive: true });
  document.addEventListener('click', e => { if (Date.now() - suppress < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { const el = e.target.closest('.tr[data-tid],[data-act=play][data-l]'); if (!el) return; const tr = trOf(el); if (tr) { e.preventDefault(); trackMenu(tr, e.clientX, e.clientY, null, false); } });

  let m = null;
  mini.addEventListener('touchstart', e => { if (e.target.closest('.mi')) m = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  mini.addEventListener('touchend', e => {
    if (!m) return; const t0 = e.changedTouches[0], dx = t0.clientX - m.x, dy = t0.clientY - m.y; m = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { suppress = Date.now(); dx < 0 ? next() : prev(); mini.animate([{ transform: `translateX(${dx < 0 ? -24 : 24}px)`, opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
    else if (dy < -40 && Math.abs(dy) > Math.abs(dx)) { suppress = Date.now(); openNP(); }
  }, { passive: true });
})();

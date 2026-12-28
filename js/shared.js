/* Shared by the website and Lwazi Connect.
   Demo storage: everything lives in this browser only. */
var SUPA = (function () {
  var KEY = 'supa:';
  function get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)) || []; } catch (e) { return []; } }
  function set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* CRM screens build HTML from text, so typed values lose any markup characters first. */
  function clean(s, max) { return String(s == null ? '' : s).replace(/'/g, '\u2019').replace(/[<>"`\\&]/g, '').trim().slice(0, max || 120); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function add(k, prefix, item) {
    var list = get(k);
    item.id = prefix + '-' + (101 + list.length);
    item.date = today();
    list.unshift(item);
    return set(k, list) ? item : null;
  }
  function update(k, id, patch) { set(k, get(k).map(function (x) { return x.id === id ? Object.assign(x, patch) : x; })); }
  function day(iso) { var p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function rand(n) { return 'R' + Number(n).toLocaleString('en-ZA').replace(/,/g, ' '); }
  function format(text) { return esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/^#+ (.*)$/gm, '<strong>$1</strong>').replace(/\n/g, '<br>'); }

  /* Ask Flafecon. Resolves to the reply, or null when live AI is not available. */
  var offline = false;
  async function ask(body) {
    if (offline || location.protocol === 'file:') return null;
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 30000);
    try {
      var r = await fetch(SUPA.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal });
      if ([404, 405, 501, 503].indexOf(r.status) > -1) offline = true;   // no server or no key: stop trying
      if (!r.ok) return null;
      return (await r.json()).text || null;
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  return { api: 'api/school', get: get, set: set, add: add, update: update, esc: esc, clean: clean, day: day, rand: rand, format: format, ask: ask };
})();

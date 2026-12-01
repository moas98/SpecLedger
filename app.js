'use strict';
/* SpecLedger — swagger/OpenAPI snapshots, diff and Markdown export. No dependencies. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const san = n => n.replace(/\W/g, '_'), cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const strip = h => (h || '').replace(/<b>(Validation)/gi, '\n$1').replace(/<br\s*\/?>|<\/(li|p)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
const stable = o => Array.isArray(o) ? '[' + o.map(stable) + ']' : o && typeof o == 'object' ? '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + stable(o[k])) + '}' : JSON.stringify(o);
const refName = r => r.split('/').pop();
const METHODS = /^(get|post|put|delete|patch|head|options)$/;
const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0).toString(16) };
let M, S = {}, curLabel = '';

/* ---------- model ---------- */
function build(spec) {
  const schemas = spec.components?.schemas || spec.definitions || {}, ops = new Map();
  const R = x => { while (x && x.$ref && !x.$ref.includes('/schemas/') && !x.$ref.includes('/definitions/')) { let n = spec; for (const k of x.$ref.slice(2).split('/')) n = n?.[k]; x = n } return x };
  for (const [path, item] of Object.entries(spec.paths || {})) for (const [m, o] of Object.entries(item)) {
    if (!METHODS.test(m)) continue;
    const d = o.description || '';
    const roles = [...d.matchAll(/<b>(\d+)<\/b>\s*-\s*([^<]+)/g)].map(x => x[1] + ' - ' + x[2].trim());
    const kind = /Allow Anonymous/.test(d) ? 'Anonymous' : /Allowed Roles:<\/b>\s*Authenticated/.test(d) ? 'Authenticated' : '';
    if (!roles.length) for (const [k, v] of Object.entries(o)) if (k.startsWith('x-allowed-roles')) roles.push(...[].concat(v).map(id => '#' + id));
    const notes = strip(d).split('\n').filter(l => !/^Allowed Roles:|^\d+ - /.test(l.trim())).join('\n').trim();
    const key = m.toUpperCase() + ' ' + path;
    ops.set(key, { key, method: m.toUpperCase(), path, o, tags: o.tags?.length ? o.tags : ['(untagged)'], roles, kind, notes, params: [...(item.parameters || []), ...(o.parameters || [])].map(R), extra: Object.fromEntries(Object.entries(item).filter(([k]) => !METHODS.test(k) && k !== 'parameters')) });
  }
  return { spec, S: schemas, ops };
}
const setM = m => { M = m; S = m.S };
const pickC = c => { if (!c) return null; const k = Object.keys(c), t = ['application/json', 'text/json', 'text/plain'].find(x => c[x]) || k[0]; return t ? { type: t, all: k, schema: c[t].schema } : null };
const vals = p => ['minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'minLength', 'maxLength', 'pattern', 'minItems', 'maxItems', 'uniqueItems', 'multipleOf', 'default', 'example'].filter(k => k in p).map(k => `${k}=${JSON.stringify(p[k])}`);
function brief(p) { if (!p) return 'void'; if (p.$ref) return refName(p.$ref); let t; if (p.enum) t = 'enum[' + p.enum.join('|') + ']'; else if (p.type == 'array') t = brief(p.items) + '[]'; else t = (p.type || 'object') + (p.format ? `<${p.format}>` : ''); return t + (p.nullable ? '?' : '') }
/* enum values + English name + Arabic label (from "Name = 1 | سند قيد" in description) */
function enumInfo(p) {
  if (!p || !p.enum) return null;
  const names = p['x-enumNames'] || [], lab = {};
  for (const m of (p.description || '').matchAll(/<li>\s*([^=<]+?)\s*=\s*([^|<]+?)\s*(?:\|\s*([^<]*))?<\/li>/g)) lab[m[2].trim()] = (m[3] || '').trim();
  return p.enum.map((v, i) => ({ value: v, name: names[i] ?? String(v), ar: lab[String(v)] || '' }));
}

/* ---------- TypeScript ---------- */
const wrap = t => /[|&]/.test(t) ? `(${t})` : t;
const J = (o, n = 160) => { const s = JSON.stringify(o); return s === undefined ? 'undefined' : s.length > n ? s.slice(0, n) + '…' : s };
const inl = (s, ctx, label) => '{ ' + Object.entries(s.properties).map(([k, v]) => `${k}${(s.required || []).includes(k) ? '' : '?'}: ${ts(v, ctx, label + '.' + k)}`).join('; ') + ' }';
function ts(s, ctx, label) {
  if (!s) return 'unknown';
  if (s.$ref) { const n = refName(s.$ref); ctx.refs.add(n); return san(n) }
  let t;
  if (s.enum) { ctx.enums.set(label, { info: enumInfo(s) }); t = s.enum.map(v => JSON.stringify(v)).join(' | ') }
  else if (s.allOf || s.oneOf || s.anyOf) {
    const a = s.allOf?.map(x => wrap(ts(x, ctx, label))).join(' & '), u = (s.oneOf || s.anyOf)?.map(x => ts(x, ctx, label)).join(' | ');
    t = [a, u && (a ? `(${u})` : u), s.properties && inl(s, ctx, label)].filter(Boolean).join(' & ');
  }
  else if (s.type == 'array') t = wrap(ts(s.items, ctx, label + '[]')) + '[]';
  else if (s.properties) t = inl(s, ctx, label);
  else if (s.type == 'object') t = typeof s.additionalProperties == 'object' ? `Record<string, ${ts(s.additionalProperties, ctx, label)}>` : 'Record<string, unknown>';
  else t = { string: s.format == 'binary' ? 'Blob' : 'string', integer: 'number', number: 'number', boolean: 'boolean' }[s.type] || 'unknown';
  return s.nullable ? t + ' | null' : t;
}
function pnotes(p) {
  const e = enumInfo(p), a = [];
  if (p.title) a.push(p.title);
  if (!e && p.description) a.push(strip(p.description).replace(/\s*\n\s*/g, ' '));
  if (e) a.push((p['x-enumFlags'] ? 'flags enum: ' : '') + e.map(x => x.name + '=' + x.value).join(', '));
  a.push(...vals(p));
  if (p.format && !/^(int|double|float)/.test(p.format)) a.push('format: ' + p.format);
  for (const k of ['writeOnly', 'deprecated']) if (p[k]) a.push(k);
  if (p.externalDocs) a.push('docs: ' + J(p.externalDocs, 120));
  return a.join(' · ').replace(/\*\//g, '* /');
}
function iface(n, ctx) {
  const s = S[n]; if (!s) return `// ${n}: not found in spec`;
  const doc = [s.title, s.description && strip(s.description).replace(/\s*\n\s*/g, ' '), s.deprecated && '@deprecated', s.example !== undefined && '@example ' + J(s.example, 200),
    s.additionalProperties === false && '@strict (additionalProperties: false)', s.discriminator && '@discriminator ' + J(s.discriminator, 120), s['x-enumFlags'] && '@flags',
    ...Object.entries(s).filter(([k]) => k.startsWith('x-') && !/^x-enum(Names|Values|Flags)$/.test(k)).map(([k, v]) => `@${k} ${J(v, 100)}`)].filter(Boolean);
  const d = doc.length ? `/** ${doc.join(' · ').replace(/\*\//g, '* /')} */\n` : '';
  if (!s.properties || s.allOf || s.oneOf || s.anyOf) return `${d}export type ${san(n)} = ${ts(s, ctx, n)};`;
  const req = s.required || [];
  const body = Object.entries(s.properties).map(([k, p]) => {
    const c = pnotes(p);
    return `${c ? `  /** ${c} */\n` : ''}  ${p.readOnly ? 'readonly ' : ''}${/^[\w$]+$/.test(k) ? k : JSON.stringify(k)}${req.includes(k) ? '' : '?'}: ${ts(p, ctx, n + '.' + k)};`;
  }).join('\n');
  const ap = s.additionalProperties && s.additionalProperties !== false ? `\n  [key: string]: ${typeof s.additionalProperties == 'object' ? ts(s.additionalProperties, ctx, n) : 'unknown'};` : '';
  return `${d}export interface ${san(n)} {\n${body}${ap}\n}`;
}
const direct = (() => { const memo = new WeakMap(); return (SS, n) => { let m = memo.get(SS); if (!m) memo.set(SS, m = new Map()); if (!m.has(n)) m.set(n, new Set([...JSON.stringify(SS[n] || {}).matchAll(/#\/(?:components\/schemas|definitions)\/([^"]+)/g)].map(x => x[1]))); return m.get(n) } })();
const deep = (SS, seed) => { const seen = new Set(), q = [...seed]; while (q.length) { const n = q.pop(); if (seen.has(n)) continue; seen.add(n); direct(SS, n).forEach(x => q.push(x)) } return seen };
const opRefs = op => new Set([...JSON.stringify(op.o).matchAll(/#\/(?:components\/schemas|definitions)\/([^"]+)/g)].map(m => m[1]));

function flat(s, path, depth, seen, rows) {
  if (!s || rows.length > 250) return;
  if (s.$ref) { const n = refName(s.$ref); if (seen.has(n) || depth > 4) return; return flat(S[n], path, depth, new Set(seen).add(n), rows) }
  if (s.type == 'array') return flat(s.items, path + '[]', depth, seen, rows);
  for (const x of s.allOf || []) flat(x, path, depth, seen, rows);
  for (const x of s.oneOf || s.anyOf || []) flat(x, path, depth, seen, rows);
  const req = s.required || [];
  for (const [k, p] of Object.entries(s.properties || {})) {
    const pp = path ? path + '.' + k : k, e = enumInfo(p);
    rows.push([pp, brief(p), req.includes(k) ? 'yes' : 'no', [...vals(p), p.nullable ? 'nullable' : '', p.readOnly ? 'readOnly (server-set)' : '', p.writeOnly ? 'writeOnly' : ''].filter(Boolean).join('; '),
      e ? e.map(x => `${x.value}=${x.name}${x.ar ? ' / ' + x.ar : ''}`).join(', ') : strip(p.description || '')]);
    if (p.$ref || p.items || p.properties) flat(p, pp, depth + 1, seen, rows);
  }
}

/* ---------- Markdown export ---------- */
const pdesc = p => { let d = strip(p.description || ''); if (enumInfo(p.schema)) d = d.split('Possible values:')[0].trim(); return d };
const tc = s => '`' + s.replace(/\|/g, '\\|') + '`';
const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, '<br>') || '—';
const vtable = (title, rows) => rows.length ? [title, '', '| Field | Type | Required | Constraints | Notes / allowed values |', '|---|---|---|---|---|', ...rows.map(r => `| \`${r[0]}\` | ${tc(r[1])} | ${r[2]} | ${cell(r[3])} | ${cell(r[4])} |`), ''] : [];
const pextra = p => {
  const a = [...vals(p.schema || {})];
  for (const k of ['style', 'explode', 'allowEmptyValue', 'allowReserved', 'deprecated']) if (k in p) a.push(`${k}=${p[k]}`);
  if ('example' in p) a.push('example=' + J(p.example)); if (p.examples) a.push('examples=' + J(p.examples)); if (p.content) a.push('content=' + Object.keys(p.content).join(','));
  const f = p.schema?.format || p.schema?.items?.format; if (f) a.push('format=' + f); if (p.schema?.nullable) a.push('nullable');
  const d = pdesc(p); if (d) a.push(d); return a;
};
const fence = (lang, t) => ['```' + lang, t, '```'];
function genMd(keys, opts = {}) {
  const raw = !!opts.raw, ctx = { refs: new Set(), enums: new Map() };
  const ops = keys.map(k => M.ops.get(k)).filter(Boolean).sort((a, b) => a.tags[0].localeCompare(b.tags[0]) || a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  const sp = M.spec, info = sp.info || {}, tagMeta = Object.fromEntries((sp.tags || []).map(t => [t.name, t]));
  const o = [`# ${info.title || 'API'} — endpoint reference`, '', `> Snapshot **${curLabel}** · API version ${info.version || '?'} · ${ops.length} endpoint(s) · generated ${new Date().toISOString().slice(0, 10)}`, '', '## API overview', '',
    `- **Title:** ${info.title || '—'}`, `- **Version:** ${info.version || '—'} (${sp.openapi ? 'OpenAPI ' + sp.openapi : sp.swagger ? 'Swagger ' + sp.swagger : 'spec'})`];
  if (info.description) o.push(`- **Description:** ${strip(info.description).replace(/\n/g, ' ')}`);
  for (const k of ['termsOfService', 'contact', 'license']) if (info[k]) o.push(`- **${k}:** ${J(info[k], 300)}`);
  for (const k of Object.keys(info)) if (k.startsWith('x-')) o.push(`- **${k}:** ${J(info[k], 300)}`);
  if (sp.servers?.length) o.push(`- **Servers (base URLs):** ${sp.servers.map(x => '`' + x.url + '`' + (x.description ? ' — ' + x.description : '') + (x.variables ? ' ' + J(x.variables, 200) : '')).join(', ')}`);
  if (sp.basePath || sp.host) o.push(`- **Host / basePath:** \`${sp.host || ''}${sp.basePath || ''}\``);
  for (const [n, v] of Object.entries(sp.components?.securitySchemes || sp.securityDefinitions || {})) o.push(`- **Security scheme \`${n}\`:** ${J(v, 400)}`);
  if (sp.security) o.push(`- **Global security requirement:** ${J(sp.security)}`);
  if (sp.externalDocs) o.push(`- **External docs:** ${J(sp.externalDocs)}`);
  o.push('');
  let tag = '';
  for (const op of ops) {
    if (op.tags[0] !== tag) { tag = op.tags[0]; const tm = tagMeta[tag] || {}; o.push(`## Tag: ${tag}`, ''); if (tm.description) o.push(`> ${strip(tm.description).replace(/\n/g, ' ')}`, ''); if (tm.externalDocs) o.push(`External docs: ${J(tm.externalDocs)}`, '') }
    const nm = cap(op.method.toLowerCase()) + op.path.split(/\W+/).filter(Boolean).map(cap).join('');
    o.push(`### \`${op.method} ${op.path}\``, '');
    if (op.o.summary) o.push(`**${op.o.summary}**`, '');
    if (op.o.deprecated) o.push('⚠️ **Deprecated**', '');
    o.push(`- **Tags:** ${op.tags.join(', ')}`,
      `- **Auth:** ${op.kind === 'Anonymous' ? 'Anonymous (no token needed)' : 'Bearer JWT' + (op.kind === 'Authenticated' ? ' — any authenticated user' : '')}`,
      `- **Permissions:** ${op.roles.length ? op.roles.map(r => '`' + r + '`').join(', ') : (op.kind || 'not declared')}`);
    if (op.o.operationId) o.push(`- **operationId:** \`${op.o.operationId}\``);
    if (op.o.externalDocs) o.push(`- **External docs:** ${J(op.o.externalDocs)}`);
    if ('security' in op.o) o.push(`- **Security override:** ${J(op.o.security)}`);
    if (op.o.servers) o.push(`- **Servers override:** ${J(op.o.servers, 300)}`);
    if (op.o.callbacks) o.push(`- **Callbacks:** ${J(op.o.callbacks, 300)}`);
    for (const [k, v] of Object.entries(op.o)) if (k.startsWith('x-') && !k.startsWith('x-allowed-roles')) o.push(`- **Extension** \`${k}\`: ${J(v, 200)}`);
    if (Object.keys(op.extra).length) o.push(`- **Path-level:** ${J(op.extra, 300)}`);
    o.push('');
    if (op.notes) o.push('**Notes**', '', ...op.notes.split('\n').map(l => '> ' + l), '');
    if (op.params.length) {
      o.push('#### Parameters', '', '| Name | In | Type | Required | Constraints / notes |', '|---|---|---|---|---|');
      for (const p of op.params) o.push(`| \`${p.name}\` | ${p.in} | ${tc(ts(p.schema, ctx, nm + '.' + p.name))} | ${p.required ? 'yes' : 'no'} | ${cell(pextra(p).join('; '))} |`);
      o.push('', '```ts', `export interface ${nm}Params {`, ...op.params.map(p => `  ${/^\w+$/.test(p.name) ? p.name : JSON.stringify(p.name)}${p.required ? '' : '?'}: ${ts(p.schema, ctx, nm + '.' + p.name)}; // ${p.in}`), '}', '```', '');
      const prow = []; for (const p of op.params) if (p.schema && (p.schema.$ref || p.schema.items?.$ref || p.schema.properties)) flat(p.schema, p.name, 0, new Set(), prow);
      o.push(...vtable('#### Validation — structured parameters', prow));
    }
    const rb = op.o.requestBody;
    if (rb) {
      o.push('#### Request body', '');
      if (rb.description) o.push('> ' + strip(rb.description).replace(/\n/g, '\n> '), '');
      o.push(`- Required: ${rb.required ? 'yes' : 'no'}`);
      const gs = new Map();
      for (const [ct, c] of Object.entries(rb.content || {})) {
        const sg = stable(c.schema); if (!gs.has(sg)) gs.set(sg, { s: c.schema, t: [], x: [] }); const g = gs.get(sg); g.t.push(ct);
        if (c.example !== undefined) g.x.push('example: ' + J(c.example, 300)); if (c.examples) g.x.push('examples: ' + J(c.examples, 300)); if (c.encoding) g.x.push('encoding: ' + J(c.encoding, 400));
      }
      for (const g of gs.values()) o.push(`- ${g.t.map(x => '`' + x + '`').join(', ')} → ${tc(ts(g.s, ctx, nm + '.body'))}${g.x.length ? ' · ' + g.x.join(' · ') : ''}`);
      o.push('');
      for (const g of gs.values()) { const rows = []; flat(g.s, '', 0, new Set(), rows); o.push(...vtable(`#### Validation — request body (${g.t.join(', ')})`, rows)) }
    }
    o.push('#### Responses', '', '| Status | Type | Content types | Details |', '|---|---|---|---|');
    for (const [c, r] of Object.entries(op.o.responses || {})) {
      const groups = new Map();
      for (const [ct, x] of Object.entries(r.content || {})) { const sg = stable(x.schema); if (!groups.has(sg)) groups.set(sg, { s: x.schema, t: [], ex: [] }); const g = groups.get(sg); g.t.push(ct); if (x.example !== undefined) g.ex.push('example: ' + J(x.example, 300)); if (x.examples) g.ex.push('examples: ' + J(x.examples, 300)) }
      const det = [r.$ref && 'ref: ' + r.$ref, r.headers && 'headers: ' + J(r.headers, 300), r.links && 'links: ' + J(r.links, 300)].filter(Boolean);
      if (!groups.size) o.push(`| ${c} ${cell(r.description)} | — | — | ${cell(det.join('; '))} |`);
      for (const g of groups.values()) o.push(`| ${c} ${cell(r.description)} | ${tc(ts(g.s, ctx, nm + '.' + c))} | ${g.t.join(', ')} | ${cell([...det, ...g.ex].join('; '))} |`);
    }
    o.push('');
    if (raw) o.push('<details><summary>Raw OpenAPI JSON</summary>', '', ...fence('json', JSON.stringify({ [op.key]: op.o, ...(Object.keys(op.extra).length ? { pathLevel: op.extra } : {}) }, null, 2)), '', '</details>', '');
    o.push('---', '');
  }
  const need = deep(S, ctx.refs);
  const types = [...need].sort().map(n => iface(n, ctx));
  if (types.length) o.push('## TypeScript types', '', ...fence('ts', types.join('\n\n')), '');
  const g = new Map();
  for (const [label, e] of ctx.enums) { if (!e.info) continue; const sig = stable(e.info); if (!g.has(sig)) g.set(sig, { info: e.info, labels: [] }); g.get(sig).labels.push(label) }
  if (g.size) {
    o.push('## Enums & locales (AR / EN)', '');
    for (const { info: inf, labels } of g.values()) o.push(`### ${labels[0]}`, '', `Used by: ${labels.slice(0, 8).map(x => '`' + x + '`').join(', ')}${labels.length > 8 ? ` +${labels.length - 8} more` : ''}`, '',
      '| Value | Name (EN) | Arabic (AR) |', '|---|---|---|', ...inf.map(e => `| ${e.value} | ${e.name} | ${e.ar || '—'} |`), '',
      '```ts', `export const ${san(labels[0])} = {`, ...inf.map(e => `  ${/^\w+$/.test(e.name) ? e.name : JSON.stringify(e.name)}: { value: ${JSON.stringify(e.value)}, en: ${JSON.stringify(e.name)}, ar: ${JSON.stringify(e.ar)} },`), '} as const;', '```', '');
  }
  if (raw && need.size) o.push('## Raw JSON — referenced schemas', '', '<details><summary>Show</summary>', '', ...fence('json', JSON.stringify(Object.fromEntries([...need].sort().map(n => [n, S[n]])), null, 2)), '', '</details>', '');
  return o.join('\n');
}

/* ---------- diff ---------- */
function opParts(op) {
  const P = { summary: op.o.summary || '', notes: op.notes, permissions: op.roles.join(', ') || op.kind, tags: op.tags.join(', ') };
  for (const p of op.params) P[`param ${p.name} (${p.in})`] = [brief(p.schema), p.required ? 'required' : 'optional', ...vals(p.schema || {})].join(' ');
  if (op.o.requestBody) { const b = pickC(op.o.requestBody.content); P.body = b ? brief(b.schema) + ' [' + b.all.join(', ') + ']' : '(none)' }
  for (const [c, r] of Object.entries(op.o.responses || {})) { const x = pickC(r.content); P['response ' + c] = x ? brief(x.schema) : '(empty)' }
  if (op.o.deprecated) P.deprecated = 'yes';
  return P;
}
function schemaParts(s) {
  const P = {}, req = s.required || [];
  if (s.description) P.description = strip(s.description).slice(0, 200);
  if (s.enum || !s.properties) P.type = brief(s);
  (enumInfo(s) || []).forEach(x => P[`enum =${x.value}`] = x.name + (x.ar ? ' | ' + x.ar : ''));
  for (const [k, p] of Object.entries(s.properties || {})) {
    P['prop ' + k] = [brief(p).replace(/^enum\[.*?\]/, 'enum'), req.includes(k) ? 'required' : '', ...vals(p), p.readOnly ? 'readOnly' : ''].filter(Boolean).join(' ');
    (enumInfo(p) || []).forEach(x => P[`enum ${k}=${x.value}`] = x.name + (x.ar ? ' | ' + x.ar : ''));
  }
  return P;
}
const dparts = (a, b) => { const L = []; for (const k in b) if (!(k in a)) L.push(['+', k, b[k]]); else if (a[k] !== b[k]) L.push(['~', k, a[k] + '  →  ' + b[k]]); for (const k in a) if (!(k in b)) L.push(['−', k, a[k]]); return L };
const norm = (x, k) => Array.isArray(x) ? (['required', 'tags'].includes(k) ? [...x].sort() : k === 'parameters' ? Object.fromEntries(x.map(p => [(p.name || p.$ref) + '@' + p.in, norm(p)])) : x.map(v => norm(v))) : x && typeof x == 'object' ? Object.fromEntries(Object.entries(x).map(([a, v]) => [a, norm(v, a)])) : x;
const normOp = o => { const c = { ...o }, r = []; for (const k of Object.keys(c)) if (k.startsWith('x-allowed-roles')) { r.push(...[].concat(c[k])); delete c[k] } if (r.length) c['x-allowed-roles'] = r.sort(); return c };
function jdiff(a, b, path, out) {
  if (out.length > 400) return;
  const isO = x => x && typeof x == 'object';
  if (isO(a) && isO(b) && Array.isArray(a) === Array.isArray(b)) {
    if (Array.isArray(a)) for (let i = 0; i < Math.max(a.length, b.length); i++) jdiff(a[i], b[i], path + '[' + i + ']', out);
    else for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) jdiff(a[k], b[k], path ? path + '.' + k : k, out);
  } else if (a === undefined) out.push(['+', path, J(b)]);
  else if (b === undefined) out.push(['−', path, J(a)]);
  else if (stable(a) !== stable(b)) out.push(['~', path, J(a) + '  →  ' + J(b)]);
}
const rawDiff = (a, b) => { const out = []; jdiff(norm(a), norm(b), '', out); return out.map(([x, k, v]) => [x, 'raw ' + k, v]) };
const metaOf = m => { const { paths, components, definitions, ...rest } = m.spec, c = { ...(components || {}) }; delete c.schemas; return { ...rest, components: c } };
function diff(A, B) {
  const D = { ops: { added: [], removed: [], changed: [], typed: [] }, sch: { added: [], removed: [], changed: [] }, st: new Map(), meta: [] }, chg = new Set();
  for (const n in B.S) {
    if (!(n in A.S)) { D.sch.added.push(n); continue }
    if (stable(A.S[n]) === stable(B.S[n])) continue;
    const L = [...dparts(schemaParts(A.S[n]), schemaParts(B.S[n])), ...rawDiff(A.S[n], B.S[n])];
    if (L.length) { D.sch.changed.push({ n, L }); chg.add(n) }
  }
  for (const n in A.S) if (!(n in B.S)) D.sch.removed.push(n);
  for (const [k, op] of B.ops) {
    const a = A.ops.get(k);
    if (!a) { D.ops.added.push(k); D.st.set(k, 'new'); continue }
    const L = [...dparts(opParts(a), opParts(op)), ...rawDiff({ o: normOp(a.o), extra: a.extra }, { o: normOp(op.o), extra: op.extra })];
    if (L.length) { D.ops.changed.push({ k, L }); D.st.set(k, 'changed'); continue }
    const hit = [...deep(B.S, opRefs(op))].filter(n => chg.has(n));
    if (hit.length) { D.ops.typed.push({ k, hit }); D.st.set(k, 'types') }
  }
  for (const k of A.ops.keys()) if (!B.ops.has(k)) D.ops.removed.push(k);
  D.meta = rawDiff(metaOf(A), metaOf(B)).map(([x, k, v]) => [x, k.slice(4), v]);
  return D;
}
function changesMd(D, a, b) {
  const o = [`# API changes`, '', `> ${a} → ${b}`, '', `- New endpoints: ${D.ops.added.length}`, `- Removed endpoints: ${D.ops.removed.length}`, `- Changed endpoints: ${D.ops.changed.length}`, `- Endpoints affected by type changes: ${D.ops.typed.length}`, `- Schemas: +${D.sch.added.length} −${D.sch.removed.length} ~${D.sch.changed.length}`, `- API metadata changes (info, servers, security, tags…): ${D.meta.length}`, ''];
  const ln = L => L.map(([x, k, v]) => `  - \`${x}\` ${k}: ${v}`);
  if (D.meta.length) o.push('## API metadata', ...ln(D.meta), '');
  if (D.ops.added.length) o.push('## New endpoints', ...D.ops.added.map(k => `- \`${k}\``), '');
  if (D.ops.removed.length) o.push('## Removed endpoints', ...D.ops.removed.map(k => `- \`${k}\``), '');
  if (D.ops.changed.length) o.push('## Changed endpoints', ...D.ops.changed.flatMap(c => [`- \`${c.k}\``, ...ln(c.L)]), '');
  if (D.ops.typed.length) o.push('## Endpoints affected by schema changes', ...D.ops.typed.map(c => `- \`${c.k}\` ← ${c.hit.join(', ')}`), '');
  if (D.sch.added.length) o.push('## New schemas', ...D.sch.added.map(n => `- \`${n}\``), '');
  if (D.sch.removed.length) o.push('## Removed schemas', ...D.sch.removed.map(n => `- \`${n}\``), '');
  if (D.sch.changed.length) o.push('## Changed schemas', ...D.sch.changed.flatMap(c => [`- \`${c.n}\``, ...ln(c.L)]), '');
  return o.join('\n');
}

const KNOWN = {
  top: ['openapi', 'swagger', 'info', 'servers', 'paths', 'components', 'security', 'tags', 'externalDocs', 'host', 'basePath', 'securityDefinitions', 'definitions'],
  info: ['title', 'version', 'description', 'termsOfService', 'contact', 'license'], server: ['url', 'description', 'variables'], tag: ['name', 'description', 'externalDocs'], pathitem: ['*'],
  operation: ['tags', 'summary', 'description', 'operationId', 'parameters', 'requestBody', 'responses', 'deprecated', 'security', 'servers', 'externalDocs', 'callbacks'],
  parameter: ['name', 'in', 'schema', 'required', 'description', 'example', 'examples', 'style', 'explode', 'allowEmptyValue', 'allowReserved', 'deprecated', 'content'],
  requestBody: ['content', 'required', 'description'], response: ['description', 'content', 'headers', 'links', '$ref'], mediaType: ['schema', 'example', 'examples', 'encoding'],
  schema: ['type', '$ref', 'default', 'description', 'format', 'enum', 'items', 'example', 'nullable', 'oneOf', 'anyOf', 'allOf', 'required', 'properties', 'additionalProperties', 'readOnly', 'writeOnly', 'deprecated', 'title', 'discriminator', 'externalDocs', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'minLength', 'maxLength', 'pattern', 'minItems', 'maxItems', 'uniqueItems', 'multipleOf'],
  components: ['schemas', 'securitySchemes'],
};
function audit(spec) {
  const L = {}, add = (l, k) => { L[l] = L[l] || {}; L[l][k] = (L[l][k] || 0) + 1 }, tot = { endpoints: 0, parameters: 0, schemas: 0, enums: 0, enumValues: 0, missingAr: 0, examples: 0 }, miss = [];
  const sch = (s, label) => {
    if (!s || typeof s != 'object') return;
    for (const k in s) add('schema', k);
    if ('example' in s) tot.examples++;
    if (s.enum) { const e = enumInfo(s); tot.enums++; tot.enumValues += e.length; e.forEach(x => { if (!x.ar) { tot.missingAr++; if (miss.length < 300) miss.push(`${label}: ${x.name} = ${x.value}`) } }) }
    if (typeof s.items == 'object') sch(s.items, label + '[]'); if (typeof s.additionalProperties == 'object') sch(s.additionalProperties, label);
    for (const [k, p] of Object.entries(s.properties || {})) sch(p, label + '.' + k);
    for (const k of ['allOf', 'oneOf', 'anyOf']) (s[k] || []).forEach(x => sch(x, label));
  };
  Object.keys(spec).forEach(k => add('top', k)); Object.keys(spec.info || {}).forEach(k => add('info', k));
  (spec.servers || []).forEach(x => Object.keys(x).forEach(k => add('server', k))); (spec.tags || []).forEach(t => Object.keys(t).forEach(k => add('tag', k)));
  for (const item of Object.values(spec.paths || {})) {
    Object.keys(item).filter(k => !METHODS.test(k)).forEach(k => add('pathitem', k));
    for (const [m, o] of Object.entries(item)) {
      if (!METHODS.test(m)) continue; tot.endpoints++; Object.keys(o).forEach(k => add('operation', k));
      for (const p of [...(item.parameters || []), ...(o.parameters || [])]) { tot.parameters++; Object.keys(p).forEach(k => add('parameter', k)); if ('example' in p) tot.examples++; sch(p.schema, `${m.toUpperCase()} ${p.name}`) }
      const rb = o.requestBody; if (rb) { Object.keys(rb).forEach(k => add('requestBody', k)); for (const c of Object.values(rb.content || {})) { Object.keys(c).forEach(k => add('mediaType', k)); sch(c.schema, 'body') } }
      for (const r of Object.values(o.responses || {})) { Object.keys(r).forEach(k => add('response', k)); for (const c of Object.values(r.content || {})) { Object.keys(c).forEach(k => add('mediaType', k)); sch(c.schema, 'response') } Object.values(r.headers || {}).forEach(h => sch(h.schema, 'header')) }
    }
  }
  const defs = spec.components?.schemas || spec.definitions || {}; tot.schemas = Object.keys(defs).length;
  for (const [n, s] of Object.entries(defs)) sch(s, n);
  Object.keys(spec.components || {}).forEach(k => add('components', k));
  const ext = ['operation', 'schema', 'parameter', 'response', 'mediaType', 'requestBody', 'info', 'tag', 'server'];
  const rows = Object.entries(L).flatMap(([l, ks]) => Object.entries(ks).map(([k, n]) => ({ level: l, key: k, n, status: (KNOWN[l] || []).some(x => x === k || x === '*') || (k.startsWith('x-') && ext.includes(l)) ? 'rendered' : 'raw' })));
  return { rows, totals: tot, missing: miss };
}

if (typeof document !== 'undefined') {
/* ---------- storage ---------- */
const idb = new Promise((ok, no) => { const q = indexedDB.open('spec-ledger', 1); q.onupgradeneeded = () => { q.result.createObjectStore('meta', { keyPath: 'id' }); q.result.createObjectStore('spec') }; q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) });
const dbq = async (st, mode, fn) => { const d = await idb; return new Promise((ok, no) => { const t = d.transaction(st, mode), r = fn(t.objectStore(st)); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error) }) };

/* ---------- state + UI ---------- */
let metas = [], curId = '', baseId = '', B = null, D = null, filter = 'all', tab = 'explorer';
const sel = new Set();
const fmt = t => new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const label = m => m ? `${m.name} · ${fmt(m.addedAt)}` : '';
const kb = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1e3) + ' KB';
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2800) };
const save = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) };
const copy = async t => { try { await navigator.clipboard.writeText(t) } catch { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); document.execCommand('copy'); x.remove() } toast('Copied to clipboard') };

/* default snapshot name: a pattern the person can edit; tokens {file} {title} {version} {date} */
const pat0 = () => { try { return localStorage.getItem('sl-pattern') || '{file}' } catch { return '{file}' } };
const fmtName = (pt, it) => pt.replace(/\{(file|title|version|date)\}/g, (_, k) => ({ file: it.file.replace(/\.json$/i, ''), title: it.spec.info?.title || '', version: it.spec.info?.version || '', date: new Date().toISOString().slice(0, 10) })[k]).replace(/\s+/g, ' ').trim() || it.file;
function askNames(items) {
  return new Promise(res => {
    const d = $('#dlg'), rows = $('#dlgRows'), pat = $('#pat');
    pat.value = pat0(); d.returnValue = '';
    rows.innerHTML = items.map((it, i) => `<label class="nrow"><span class="fn">${esc(it.file)}<small>${kb(it.size)} · ${it.ops} endpoints</small></span><input class="txt" data-i="${i}" maxlength="120" autocomplete="off"></label>`).join('');
    const fill = () => items.forEach((it, i) => { const inp = rows.children[i].querySelector('input'); if (!inp.dataset.edited) inp.value = fmtName(pat.value, it) });
    rows.oninput = e => { if (e.target.dataset.i !== undefined) e.target.dataset.edited = 1 };
    pat.oninput = fill; fill();
    d.onclose = () => {
      if (d.returnValue !== 'ok') return res(null);
      try { localStorage.setItem('sl-pattern', pat.value.trim() || '{file}') } catch { }
      res(items.map((it, i) => rows.children[i].querySelector('input').value.trim() || it.file));
    };
    d.showModal(); const f = rows.querySelector('input'); f.focus(); f.select();
  });
}
async function ingest(files) {
  let last = ''; const items = [];
  for (const f of files) {
    let spec, text;
    try { text = await f.text(); spec = JSON.parse(text) } catch { toast(f.name + ': not valid JSON'); continue }
    if (!spec.paths) { toast(f.name + ': no "paths" — not a swagger/OpenAPI file'); continue }
    const h = hash(text), dup = metas.find(m => m.hash === h) || items.find(x => x.hash === h);
    if (dup) { toast(`${f.name} is identical to "${dup.name || dup.file}" — skipped`); if (dup.id) last = dup.id; continue }
    const mm = build(spec); items.push({ file: f.name, spec, hash: h, size: text.length, ops: mm.ops.size, schemas: Object.keys(mm.S).length });
  }
  if (items.length) {
    const names = await askNames(items);
    if (names) for (const [i, it] of items.entries()) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const meta = { id, name: names[i], file: it.file, addedAt: Date.now() + i, size: it.size, hash: it.hash, title: it.spec.info?.title || '', version: it.spec.info?.version || '', ops: it.ops, schemas: it.schemas };
      await dbq('spec', 'readwrite', s => s.put(it.spec, id)); await dbq('meta', 'readwrite', s => s.put(meta));
      metas.unshift(meta); last = id;
    }
  }
  if (!last) return;
  metas.sort((a, b) => b.addedAt - a.addedAt);
  curId = last; const i = metas.findIndex(m => m.id === last); baseId = metas[i + 1]?.id || '';
  await load();
}
async function load() {
  if (!curId) return render();
  const spec = await dbq('spec', 'readonly', s => s.get(curId));
  setM(build(spec)); curLabel = label(metas.find(m => m.id === curId));
  B = null; D = null;
  if (baseId && baseId !== curId) { B = build(await dbq('spec', 'readonly', s => s.get(baseId))); D = diff(B, M) }
  sel.clear(); render();
}
function render() {
  const has = metas.length > 0;
  $('#drop').hidden = has; $('#cmp').hidden = $('#tabs').hidden = !has;
  if (!has) { $$('.view').forEach(v => v.hidden = true); return }
  $('#cur').innerHTML = metas.map(m => `<option value="${m.id}" ${m.id === curId ? 'selected' : ''}>${esc(label(m))}</option>`).join('');
  $('#base').innerHTML = '<option value="">— none —</option>' + metas.filter(m => m.id !== curId).map(m => `<option value="${m.id}" ${m.id === baseId ? 'selected' : ''}>${esc(label(m))}</option>`).join('');
  const t = M?.spec.info || {}; $('#meta').innerHTML = [t.title, 'v' + (t.version || '?'), M?.ops.size + ' endpoints', Object.keys(S).length + ' schemas'].filter(Boolean).map(x => `<i>${esc(x)}</i>`).join('');
  const n = D ? D.ops.added.length + D.ops.changed.length + D.ops.typed.length + D.ops.removed.length + D.meta.length : 0; $('#chgN').textContent = n || '';
  showTab(tab); renderTree(); renderChanges(); renderSnaps(); renderCoverage();
}
function showTab(t) {
  tab = t; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  ['explorer', 'changes', 'snaps', 'coverage'].forEach(x => $('#v-' + x).hidden = x !== t || !metas.length);
}
function renderTree() {
  const q = $('#q').value.toLowerCase(), tags = new Map();
  for (const op of M.ops.values()) {
    const st = D?.st.get(op.key) || '';
    if (filter === 'new' && st !== 'new') continue; if (filter === 'changed' && !(st && st !== 'new')) continue;
    if (q && !(op.key + ' ' + (op.o.summary || '') + ' ' + op.roles.join(' ') + ' ' + op.tags.join(' ')).toLowerCase().includes(q)) continue;
    for (const t of op.tags) { if (!tags.has(t)) tags.set(t, []); tags.get(t).push(op) }
  }
  const groups = new Map(); [...tags.keys()].sort().forEach(t => { const g = t.split('.')[0]; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(t) });
  const open = q || filter !== 'all' ? 'open' : '';
  $('#tree').innerHTML = [...groups].map(([g, ts_]) => `<div class="grp"><h4>${esc(g)}<small>${ts_.reduce((a, t) => a + tags.get(t).length, 0)}</small></h4>` + ts_.map(t => {
    const list = tags.get(t).sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
    return `<details ${open}><summary><input type="checkbox" data-tag="1"><span>${esc(t.includes('.') ? t.slice(g.length + 1) : t)}</span><small>${list.length}</small></summary>` +
      list.map(op => { const st = D?.st.get(op.key); return `<label class="row" title="${esc(op.o.summary || '')}"><input type="checkbox" data-k="${esc(op.key)}"><span class="m ${op.method}">${op.method}</span><span class="p">${esc(op.path)}</span>${st ? `<i class="badge ${st}">${st}</i>` : ''}</label>` }).join('') + '</details>';
  }).join('') + '</div>').join('') || '<p class="empty" style="padding:12px">No endpoints match.</p>';
  $('#selDiff').hidden = !D; $('#chips').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.f === filter));
  syncChecks();
}
function syncChecks() {
  $$('#tree input[data-k]').forEach(i => i.checked = sel.has(i.dataset.k));
  $$('#tree details').forEach(d => { const r = $$('input[data-k]', d), n = r.filter(i => i.checked).length, b = $('input[data-tag]', d); b.checked = n > 0 && n === r.length; b.indeterminate = n > 0 && n < r.length });
  refreshMd();
}
let mt; function refreshMd() { clearTimeout(mt); mt = setTimeout(() => { const k = [...sel]; $('#selN').textContent = k.length + ' selected'; const md = k.length ? genMd(k, { raw: $('#raw').checked }) : '← Tick endpoints or whole tags on the left.\n\nThe Markdown for everything you select (URL, permissions, parameters, validation, TypeScript interfaces, enums with Arabic/English labels, notes) appears here.'; $('#out').innerHTML = k.length && md.length < 400000 ? hl(md) : esc(md); $('#size').textContent = k.length ? kb(md.length) + ' · ' + md.split('\n').length + ' lines' : '' }, 120) }
const hl = t => esc(t).replace(/^(#{1,6} .*)$/gm, '<span class="h">$1</span>').replace(/^(&gt; .*)$/gm, '<span class="q">$1</span>').replace(/^(```.*)$/gm, '<span class="f">$1</span>').replace(/^(\|.*)$/gm, '<span class="t">$1</span>');
const mdNow = () => genMd([...sel], { raw: $('#raw').checked });

function renderChanges() {
  const el = $('#v-changes');
  if (!D) { el.innerHTML = '<p class="empty">Choose a snapshot in “compared with” (or upload a newer swagger.json) to see what changed.</p>'; return }
  const o = D.ops, s = D.sch, card = (n, l, c) => `<div class="card ${c}"><b>${n}</b><span>${l}</span></div>`;
  const ul = L => '<ul>' + L.map(([a, k, v]) => `<li class="d${a === '+' ? 'a' : a === '−' ? 'r' : 'c'}"><code>${a}</code><span>${esc(k)}</span><em>${esc(v)}</em></li>`).join('') + '</ul>';
  const lines = L => { const f = L.filter(x => !x[1].startsWith('raw ')), r = L.filter(x => x[1].startsWith('raw ')); return (f.length ? ul(f) : '') + (r.length ? `<details><summary>Raw JSON differences <small>${r.length}</small></summary>${ul(r)}</details>` : '') };
  const opl = k => { const [m, ...p] = k.split(' '); return `<span class="m ${m}">${m}</span><span class="p">${esc(p.join(' '))}</span>` };
  const sec = (t, a) => a.length ? `<h3>${t} <small>${a.length}</small></h3>${a.join('')}` : '';
  const chips = a => a.length ? [`<div class="tchips">${a.map(n => `<code>${esc(n)}</code>`).join('')}</div>`] : [];
  el.innerHTML = `<div class="cards">${card(o.added.length, 'new endpoints', 'add')}${card(o.removed.length, 'removed endpoints', 'del')}${card(o.changed.length, 'endpoints changed', 'chg')}${card(o.typed.length, 'affected by type changes', 'chg')}${card(s.added.length + s.removed.length + s.changed.length, 'schema changes', '')}${card(D.meta.length, 'API metadata changes', '')}</div>
  <div class="bar"><button class="pri" id="selChg">Select new + changed in Explorer</button><button id="repCopy">Copy change report</button><button id="repDl">Download report (.md)</button></div>` +
    sec('API metadata (info, servers, security, tags…)', D.meta.length ? [ul(D.meta)] : []) +
    sec('New endpoints', o.added.map(k => `<div class="li">${opl(k)}</div>`)) + sec('Removed endpoints', o.removed.map(k => `<div class="li">${opl(k)}</div>`)) +
    sec('Changed endpoints', o.changed.map(c => `<details><summary>${opl(c.k)}<small>${c.L.length}</small></summary>${lines(c.L)}</details>`)) +
    sec('Affected by schema changes', o.typed.map(c => `<details><summary>${opl(c.k)}<small>${c.hit.length} type(s)</small></summary><div class="tchips">${c.hit.map(n => `<code>${esc(n)}</code>`).join('')}</div></details>`)) +
    sec('New schemas', chips(s.added)) + sec('Removed schemas', chips(s.removed)) +
    sec('Changed schemas (incl. enum values & Arabic labels)', s.changed.map(c => `<details><summary><span class="p">${esc(c.n)}</span><small>${c.L.length}</small></summary>${lines(c.L)}</details>`));
}
function renderCoverage() {
  const a = audit(M.spec), bad = a.rows.filter(r => r.status !== 'rendered'), t = a.totals, card = (n, l, c = '') => `<div class="card ${c}"><b>${n}</b><span>${l}</span></div>`;
  $('#v-coverage').innerHTML = `<div class="cards">${card(t.endpoints, 'endpoints')}${card(t.parameters, 'parameters')}${card(t.schemas, 'schemas')}${card(t.enums, 'enum fields')}${card(t.enumValues, 'enum values')}${card(t.missingAr, 'enum values without Arabic label', t.missingAr ? 'chg' : 'add')}${card(t.examples, 'examples')}</div>
  <p class="${bad.length ? 'warn' : 'ok'}">${bad.length ? bad.length + ' keyword(s) in this file have no dedicated section in the Markdown. They are still included in the “Raw JSON” blocks — keep that option ticked.' : `All ${a.rows.length} distinct keywords found in this file are rendered by the Markdown export.`}</p>` +
    (a.missing.length ? `<details><summary>Enum values with no Arabic label <small>${a.missing.length}${a.missing.length >= 300 ? '+' : ''}</small></summary><div class="tchips">${a.missing.map(x => `<span>${esc(x)}</span>`).join('')}</div></details>` : '') +
    `<table><thead><tr><th>Level</th><th>Keyword</th><th>Occurrences</th><th>Export</th></tr></thead><tbody>${a.rows.sort((x, y) => (x.status === 'raw') - (y.status === 'raw') || x.level.localeCompare(y.level)).map(r => `<tr><td>${r.level}</td><td class="n">${esc(r.key)}</td><td class="n">${r.n}</td><td class="${r.status === 'raw' ? 'warn' : 'ok'}">${r.status === 'raw' ? 'Raw JSON only' : 'Rendered'}</td></tr>`).join('')}</tbody></table>`;
}
function renderSnaps() {
  $('#v-snaps').innerHTML = `<div class="bar"><button data-a="all" class="danger">Delete all</button><span class="hint">Rename a snapshot to tell versions apart, for example “Release 2.4”. New uploads ask for a name first.</span></div><table><thead><tr><th>Name</th><th>Uploaded</th><th>Version</th><th>Endpoints</th><th>Schemas</th><th>Size</th><th></th></tr></thead><tbody>` +
    metas.map(m => `<tr class="${m.id === curId ? 'cur' : ''}"><td>${esc(m.name)}${m.file && m.file !== m.name ? `<small class="orig">${esc(m.file)}</small>` : ''}</td><td class="n">${fmt(m.addedAt)}</td><td class="n">${esc(m.version)}</td><td class="n">${m.ops}</td><td class="n">${m.schemas}</td><td class="n">${kb(m.size)}</td><td class="acts"><button data-a="view" data-id="${m.id}">View</button><button data-a="base" data-id="${m.id}">Baseline</button><button data-a="ren" data-id="${m.id}">Rename</button><button data-a="del" data-id="${m.id}" class="danger">Delete</button></td></tr>`).join('') + '</tbody></table>';
}
function startRename(m, tr) {
  const td = tr.firstElementChild; td.innerHTML = `<input class="txt ren" maxlength="120" value="${esc(m.name)}" aria-label="Snapshot name">`;
  const inp = $('input', td); inp.focus(); inp.select(); let done = false;
  const end = async ok => {
    if (done) return; done = true; const v = inp.value.trim();
    if (ok && v && v !== m.name) { m.name = v; await dbq('meta', 'readwrite', s => s.put(m)); if (m.id === curId) curLabel = label(m); toast('Renamed') }
    render();
  };
  inp.onkeydown = e => { if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false) }; inp.onblur = () => end(true);
}

/* ---------- events ---------- */
const pick = () => $('#file').click();
$('#upBtn').onclick = $('#upBtn2').onclick = pick;
$('#file').onchange = e => { ingest([...e.target.files]); e.target.value = '' };
addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('over') });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('over') });
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('over'); ingest([...e.dataTransfer.files]) });
$('#cur').onchange = e => { curId = e.target.value; if (baseId === curId) baseId = ''; load() };
$('#base').onchange = e => { baseId = e.target.value; load() };
$('#tabs').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) showTab(t) };
$('#q').oninput = renderTree;
$('#chips').onclick = e => { const f = e.target.dataset.f; if (f) { filter = f; renderTree() } };
$('#tree').onchange = e => {
  const i = e.target;
  if (i.dataset.tag) $$('input[data-k]', i.closest('details')).forEach(r => i.checked ? sel.add(r.dataset.k) : sel.delete(r.dataset.k));
  else if (i.dataset.k) i.checked ? sel.add(i.dataset.k) : sel.delete(i.dataset.k);
  syncChecks();
};
$('#selVis').onclick = () => { $$('#tree input[data-k]').forEach(i => sel.add(i.dataset.k)); syncChecks() };
$('#raw').onchange = refreshMd;
$('#theme').onclick = () => { const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('sl-theme', r.dataset.theme) } catch { } };
addEventListener('keydown', e => { if (e.key === '/' && metas.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); showTab('explorer'); $('#q').focus() } });
$('#clr').onclick = () => { sel.clear(); syncChecks() };
$('#selDiff').onclick = () => { D.st.forEach((v, k) => sel.add(k)); syncChecks(); toast(sel.size + ' new/changed endpoints selected') };
$('#copy').onclick = () => sel.size ? copy(mdNow()) : toast('Select endpoints first');
$('#dl').onclick = () => sel.size ? save(`api-${(M.spec.info?.title || 'spec').replace(/\W+/g, '-')}-${sel.size}-endpoints.md`, mdNow()) : toast('Select endpoints first');
$('#v-changes').onclick = e => {
  const id = e.target.id; if (!id) return;
  const rep = () => changesMd(D, label(metas.find(m => m.id === baseId)), curLabel);
  if (id === 'selChg') { sel.clear(); D.st.forEach((v, k) => sel.add(k)); showTab('explorer'); filter = 'all'; renderTree(); toast(sel.size + ' endpoints selected') }
  if (id === 'repCopy') copy(rep()); if (id === 'repDl') save('api-changes.md', rep());
};
$('#v-snaps').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id, m = metas.find(x => x.id === id);
  if (b.dataset.a === 'all') {
    if (!confirm(`Delete all ${metas.length} saved snapshots? This cannot be undone.`)) return;
    await dbq('meta', 'readwrite', s => s.clear()); await dbq('spec', 'readwrite', s => s.clear());
    metas = []; curId = baseId = ''; M = null; B = null; D = null; sel.clear(); render(); toast('All snapshots deleted'); return;
  }
  if (!m) return;
  if (b.dataset.a === 'view') { curId = id; if (baseId === id) baseId = ''; await load() }
  if (b.dataset.a === 'base') { baseId = id; if (curId === id) curId = metas.find(x => x.id !== id)?.id || id; await load(); showTab('changes') }
  if (b.dataset.a === 'ren') startRename(m, b.closest('tr'));
  if (b.dataset.a === 'del' && confirm(`Delete snapshot “${m.name}”? This cannot be undone.`)) {
    await dbq('meta', 'readwrite', s => s.delete(id)); await dbq('spec', 'readwrite', s => s.delete(id));
    metas = metas.filter(x => x.id !== id); if (curId === id) curId = metas[0]?.id || ''; if (baseId === id) baseId = '';
    if (!curId) { M = null; render() } else await load();
    toast('Snapshot deleted');
  }
};

(async () => {
  try { metas = (await dbq('meta', 'readonly', s => s.getAll())).sort((a, b) => b.addedAt - a.addedAt) } catch (e) { toast('Storage unavailable: ' + e.message) }
  if (metas.length) { curId = metas[0].id; baseId = metas[1]?.id || ''; await load() } else render();
})();
}
if (typeof module !== 'undefined') module.exports = { build, setM, genMd, diff, changesMd, audit };

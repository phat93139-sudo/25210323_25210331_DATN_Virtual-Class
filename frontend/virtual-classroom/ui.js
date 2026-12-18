export const asset = (name) => new URL('./assets/' + name, import.meta.url).href;
export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icons = { home: '5d0bf', classes: '93c65', calendar: 'd3eb4', quiz: 'a34d9', chat: 'a273b', profile: '389a9', swap: '3d413', logout: '29fe5', search: 'a40fc', bell: 'f485a', arrow: 'b66ac', back: '82c23', enter: '811ed', document: 'a3c60', chevron: '07f8a', play: 'b66ac', plus: '6cfda', filter: 'a2a0e', attendance: '98c24', discussion: '388cd', announcement: '1e543', monitor: '1a4c3', people: 'ab7fb', connection: 'ff30b', cube: 'd7d34', eye: '1e493', board: '0641f', group: '17d54', zoomIn: 'cc9e0', zoomOut: 'c2d2f', reset: '6af5b', mic: 'ce585', hand: '463cb', smile: '5474e', task: 'dac77', bubble: 'e557b', members: 'ec4e4', exit: '2a89c', mail: '417ee', check: 'fd245', lock: '94a4e' };
// Icon nét bổ sung (vẽ inline, dùng currentColor để tự đổi màu theo nền sáng/tối).
const strokes = {
    play: '<path d="m8 5 12 7-12 7z"/>',
    fullscreen: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
    micOn: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    camera: '<path d="M15 10l5-3v10l-5-3z"/><rect x="3" y="6" width="12" height="12" rx="2"/>',
    cameraOff: '<path d="M15 10l5-3v10l-5-3"/><path d="M13 6H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8"/><path d="M3 3l18 18"/>',
    share: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 13V8M9.5 10.5 12 8l2.5 2.5M8 20h8M12 16v4"/>',
    record: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    pin: '<path d="M9 4h6l-1 5 3 3H7l3-3z"/><path d="M12 12v8"/>',
    attach: '<path d="M20 11.5 12 19.5a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.7 17.2a1.7 1.7 0 0 1-2.4-2.4L15 7"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="M11 13l9-9"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
    pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    emoji: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/>',
    chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
    collapse: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15.5 9.5 13 12l2.5 2.5"/>',
    video: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M10 9l4 2-4 2z"/><path d="M8 21h8"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    sync: '<path d="M20 12a8 8 0 0 1-13.7 5.7M4 12a8 8 0 0 1 13.7-5.7"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'
};
export const icon = (name) => strokes[name] ? `<svg class="icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${strokes[name]}</svg>` : `<img class="icon" src="${asset((icons[name] || icons.document) + '.svg')}" alt="" aria-hidden="true">`;
export const kbd = (key) => `<kbd>${esc(key)}</kbd>`;
export const button = (label, action = '', kind = '', glyph = '', attrs = '') => `<button type="button" class="btn ${kind}" ${action ? `data-action="${action}"` : ''} ${attrs}>${glyph ? icon(glyph) : ''}${label}</button>`;
export const link = (label, route, kind = '', glyph = '') => `<a class="btn ${kind}" href="#/${route}" ${!label ? `aria-label="${route === 'whiteboard' ? 'Mở bảng trắng' : esc(route)}"` : ''}>${glyph ? icon(glyph) : ''}${label}</a>`;
export const pill = (label, kind = '') => `<span class="pill ${kind}">${label}</span>`;
export const avatar = (s, size = '') => `<span class="avatar ${size}" style="--avatar:${s.color || '#16bfa4'}">${esc(s.initial || 'H')}</span>`;
export const toggle = (name, checked = true, label = '') => `<label class="toggle-row"><span>${label}</span><span class="switch"><input type="checkbox" name="${name}" ${checked ? 'checked' : ''} aria-label="${label || name}"><span></span></span></label>`;
export const field = (label, name, value = '', type = 'text', extra = '') => `<label class="field"><span>${label}</span><input type="${type}" name="${name}" value="${esc(value)}" ${extra}></label>`;
export const logoMark = () => `<span class="brand-icon">${logo}</span>`;
const logo = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" focusable="false"><path d="M16 4 29 10.5 16 17 3 10.5z" fill="#8fb4ff"/><path d="M5.5 15.2 16 20.5l10.5-5.3L29 16.5 16 23 3 16.5z" fill="#cfe0ff"/><path d="M5.5 21.2 16 26.5l10.5-5.3L29 22.5 16 29 3 22.5z" fill="#fff"/></svg>';
export const brand = (description = 'Không gian sinh viên') => `<a class="brand" href="#/roles" aria-label="UIT Virtual Classroom · về trang chọn vai trò"><span class="brand-icon">${logo}</span><span><strong><b>UIT</b> Virtual Classroom</strong><small>${description}</small></span></a>`;
export const card = (title, body, extra = '', cls = '') => `<section class="card ${cls}">${title ? `<div class="card-heading"><h2>${title}</h2>${extra}</div>` : ''}${body}</section>`;
export const getStudent = (list, id) => list.find(s => s.id === id);

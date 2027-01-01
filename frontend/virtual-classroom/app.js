import { frames, extraRoutes, teacherRoutes, students, defaultGroups, classMessages, groupMessages, initialTasks, topics, quickTemplates, avatarPresets, recordings, slides, hairIds } from './data.js';
import { esc, button as b, field } from './ui.js';
import * as screens from './screens.js';
import { avatarStudio, currentRecording, recordingClass, recordingLibrary, recordingList, recordingPlayer, recordingTime } from './student-tools.js';
import { readGroupFile, groupTemplate } from './group-import.js';
import { mountWhiteboard } from './whiteboard.js';
import { login, logout, isLoggedIn, getMyProfile, register, lopCuaToi, taoLop, thamGiaLop, xemLop, getCurrentUser, layAvatar, luuAvatar, dsLop, xoaTVien, xoaLop, roiLop, doiMaMoi, doiTenLop, capNhatHS, doiMK, dsBuoiHoc, taoBuoiHoc, batDau, ketThuc, thamGia, dsThamGia, doiGhe, roiBuoi } from './api.js';
import {connectRoom, send, closeRoom} from './ws.js'

const root = document.getElementById('virtual-app');
const STORE = 'uit-virtual-classroom-demo-v1';
const fresh = () => ({
    sessionParticipants: [], activeSessionId: null, selectedSeat: null, pendingSessionId: null,
    role: '', displayName: '', email: '', phone: '', userCode: '', lopHienTai: null,

    avatarStyle: 'Kiểu C · Nữ', shirtColor: '#7ba487', hair: 'Bob', glasses: false,
    avatarCategory: 0, hairColor: '#242528', avatarPose: 'Lắng nghe',

    reducedMotion: false,

    micro: false,

    camOn: false, follow: false, defaultCamera: 0, camera: '2.5d', zoom: 1, pan: 0,

    handRaised: false,

    panel: null, nextPanel: null, panelOpen: true, panelForced: false,

    boardExpanded: false,

    navCollapsed: false, classFilter: 0, attendanceFilter: 0, attendanceClass: 1, attendance: {}, attendanceConfirmed: false, recording: true,

    chatLocked: false, classMessages: structuredClone(classMessages), groupMessages: structuredClone(groupMessages), chatDraft: '',

    teacherNotes: 'Chứng minh tại sao duyệt LNR trên BST luôn thu được danh sách các khóa đã sắp xếp tăng dần. Nhấn mạnh: BST suy biến khi chèn dãy đã sắp xếp → dẫn sang AVL (bài 6).',
    groupNotes: '• BST dùng cho tra cứu từ điển, chỉ mục CSDL\n• Demo: chèn 10 phần tử, đo số bước tìm\n• Kết luận: cần cây cân bằng',

    announcementDraft: 'Các nhóm còn 5 phút. Các nhóm chuẩn bị nộp file PDF kết quả thảo luận nhé!',
    announcements: ['Nhớ mang laptop buổi sau (07/11)', 'Slide bài 5 đã cập nhật (04/11)'],

    groupMethod: 'random', groupCount: 6, groupMinutes: 15, groups: defaultGroups(),

    importErrors: [], imported: false,

    currentGroup: 1, inGroup: false, groupEnd: null,

    recallSeconds: null, recallOrigin: 'groups-monitor',

    helpRequested: false, tasks: structuredClone(initialTasks), taskFilter: 'all', taskFormOpen: false, taskDraft: {},

    files: [{ name: 'BST_ung_dung.pdf', size: '1.2 MB', owner: 'Minh', time: '08:41', selected: true },
    { name: 'demo_insert.cpp', size: '4 KB', owner: 'An', time: '08:47', selected: true }, {
        name: 'so_do_chen.png', size: '380 KB', owner: 'Lan',
        time: '08:52', selected: true
    }], uploadErrors: [],

    submissionNote: 'Nhóm em trình bày 3 ứng dụng và demo chèn 10 phần tử. Demo nằm trong demo_insert.cpp.', submitting: false, submitted: false, submittedAt: null,

    drawTool: 'pen', drawColor: '#2f6bff', drawSize: 3, drawHistory: [], quizMode: 'ai',

    quizDoc: { name: 'TaiLieu_CayNhiPhanTimKiem_BST.pdf', size: '2.4 MB', pages: 12, words: 1850 }, quizDocError: '', quizLevel: 1, quizGenerating: false,
    quizTitle: 'Kiểm tra nhanh · BST', quizQuestion: 'Duyệt trung thứ tự (LNR) cây BST chứa {50, 30, 70, 20, 40} cho kết quả nào?',
    quizOptions: ['50 30 20 40 70', '20 30 40 50 70', '20 40 30 70 50', '70 50 40 30 20'], quizCorrect: 1, quizDuration: 45, quizSeconds: 32, quizIndex: 0,
    quizAnswered: false, answer: null, loadingProgress: 64, fallback2D: false, sessionEnded: false, slideIndex: 7, presenterTab: 'slide',
    presenterPanel: true, hideThumbs: false, presentRequest: 'pending', activeConversation: null, convFilter: 'all', infoOpen: true, readConversations: [],
    threads: {}, dmDraft: '', graded: [],
    recordingClass: 'IT003.P12', recordingId: 10, recordingPosition: 0, recordingPlaying: false, recordingSpeed: 1, recordingMuted: false,
    studentSlideIndex: 7, studentSlideFollow: true, studentSlideZoom: 100, studentSlideThumbs: true, studentSlideReturn: 'classroom',
});
let state = fresh();
try { const stored = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (stored && stored.version === 2) state = { ...state, ...stored.state } } catch { sessionStorage.removeItem(STORE) }
if (!['student', 'teacher'].includes(state.role)) state.role = 'student';
state.screenStream = null; state.submitting = false; state.quizGenerating = false; state.recordingPlaying = false;
let route = '', previousRoute = '', boardCamera = '2.5d', whiteboard = null, toastTimer = null, tick = null, returnAfterLoading = 'classroom';
const save = () => { try { const { screenStream, ...persisted } = state; sessionStorage.setItem(STORE, JSON.stringify({ version: 2, state: persisted })) } catch { /* Session quota does not block interaction. */ } };
const teacher = () => state.role === 'teacher';
const timer = () => { let seconds = state.groupEnd ? Math.max(0, Math.ceil((state.groupEnd - Date.now()) / 1000)) : 702; return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}` };
const ctx = () => ({ state, route, teacher: teacher(), timer: `<span data-group-timer>${timer()}</span>` });
const now = () => new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
const teacherName = 'ThS. Nguyễn Ngọc Hân';
function toast(message) { document.getElementById('demo-toast')?.remove(); const el = document.createElement('div'); el.id = 'demo-toast'; el.className = 'toast'; el.role = 'status'; el.textContent = message; document.body.append(el); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 4500) }
function go(target) { if (route === target) render(); else location.hash = '/' + target }

async function loadLop() {
    try {
        state.classes = await lopCuaToi();
        if(!state.lopHienTai) state.lopHienTai = state.classes[0];
    }
    catch (err) {
        toast(err.message);
    }
    render();
}

async function loadChiTiet() {
    const ma = new URLSearchParams(location.hash.split('?')[1]).get('ma');
    state.classDetail = null; 
    state.classDetailError = '';
    state.classSessions = [];
    state.classMembers = []; 
    try {
        const result = await Promise.all([xemLop(ma), dsLop(ma), dsBuoiHoc(ma)]);
        state.classDetail = result[0];
        state.classMembers = result[1];
        state.lopHienTai = result[0];
        state.classSessions = result[2];
    } catch (err) {
        state.classDetailError = err.message;
    }
    render();
}

async function loadSessionParticipants(maBuoi){
    try{
        state.sessionParticipants = await dsThamGia(maBuoi);
        if (state.activeSessionId === maBuoi) {
            const me = getCurrentUser()?.ma_nguoi_dung;
            const mine = state.sessionParticipants.find(p => p.ma_nguoi_dung === me);
            if (mine) state.selectedSeat = mine.so_ghe ?? null;
        }
        render();
    }
    catch (err) {
        toast(err.message);
    }
}

async function xuLyTN(msg) {
    if(msg.type === 'presence' || msg.type === 'participants_updated')
        if(state.activeSessionId)
            loadSessionParticipants(state.activeSessionId);
    if(msg.type === 'session_ended'){
        closeRoom();
        stopShare();
        state.activeSessionId = null;
        state.sessionEnded = true;
        toast('Buổi học đã kết thúc');
        go('ended');
    }
}

async function loadProfile() {
    const user = getCurrentUser();
    if (!user) return;
    state.role = user.vai_tro === 'GIAO_VIEN' ? 'teacher' : 'student';
    state.email = user.ten_dang_nhap;
    try {
        const profile = await getMyProfile(state.role);
        if (profile.email)
            state.email = profile.email;
        else state.email = user.ten_dang_nhap
        state.phone = '';
        if (profile.so_dien_thoai) state.phone = profile.so_dien_thoai;
        state.displayName = profile.ho_ten;
        state.userCode = state.role === 'teacher' ? profile.ma_giao_vien : profile.ma_sinh_vien;
        state.chuyenMon = profile.chuyen_mon || "";
        state.ngaySinh = profile.ngay_sinh || "";
        state.diaChi = profile.dia_chi || "";
    } catch (err) {
        toast(err.message);
    }
}

async function loadAvatar() {
    try {
        const avt = await layAvatar();
        const preset = avatarPresets.find(p => p.name === state.avatarStyle && p.model === avt.mau_nhan_vat) ||
            avatarPresets.find(p => p.model === avt.mau_nhan_vat);
        if (preset) state.avatarStyle = preset.name;
        const hairName = Object.keys(hairIds).find(name => hairIds[name] === avt.kieu_toc);
        if (hairName) state.hair = hairName;
        state.hairColor = avt.mau_toc;
        state.glasses = avt.deo_kinh;
    } catch (err) {
        if (err.status !== 404)
            toast(err.message);
    }
    render();
}

function download(name, content, type = 'text/plain;charset=utf-8') { const blob = content instanceof Blob ? content : new Blob([content], { type }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }
function dialog(title, body, onSubmit = null) {
    const oldFocus = document.activeElement;
    document.getElementById('demo-dialog')?.remove();
    const el = document.createElement('div'); el.id = 'demo-dialog'; el.className = 'dialog-backdrop';
    el.innerHTML = `<section class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><h2 id="dialog-title">${esc(title)}</h2><form id="dialog-form">${body}<div class="dialog-actions">${b('Hủy', 'close-dialog')}<button type="submit" class="btn primary">${onSubmit ? 'Lưu' : 'Đóng'}</button></div></form></section>`;
    document.body.append(el);
    const close = () => { el.remove(); oldFocus?.focus() };
    el.querySelector('[data-action="close-dialog"]').onclick = close;
    el.addEventListener('click', e => { if (e.target === el) close() });
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const form = new FormData(e.target); close(); onSubmit?.(form) };
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close() } if (e.key === 'Tab') { const items = [...el.querySelectorAll('button,input,select,textarea,a[href]')].filter(n => !n.disabled); if (e.shiftKey && document.activeElement === items[0]) { items.at(-1)?.focus(); e.preventDefault() } else if (!e.shiftKey && document.activeElement === items.at(-1)) { items[0]?.focus(); e.preventDefault() } } });
    el.querySelector('input,textarea,select,button')?.focus();
}
const textDialog = (title, label, callback, value = '') => dialog(title, field(label, 'text', value, 'text', 'required maxlength="300"'), form => callback(String(form.get('text')).trim()));

const roomRoutes = ['classroom', 'fpp', 'board', 'participants', 'chat', 'quiz', 'controls', 'teacher-board', 'group-room', 'group-presenting', 'group-chat', 'tasks', 'submission', 'disconnected', 'reconnecting', 'forbidden', 'recall', 'webgl-error', 'ended'];
function render() {
    const c = ctx();
    const focusName = document.activeElement?.name; const caret = document.activeElement?.selectionStart;
    let html = '';
    if (['login', 'register', 'forgot', 'roles'].includes(route)) html = screens.authentication(c);
    else if (route === 'student') html = screens.studentDashboard(c);
    else if (route === 'prepare') html = screens.prepare(c);
    else if (route === 'profile') html = screens.profile(c);
    else if (route === 'avatar-studio') html = avatarStudio(c);
    else if (route === 'recordings') html = recordingLibrary(c);
    else if (route === 'recording-list') html = recordingList(c);
    else if (route === 'recording-player') html = recordingPlayer(c);
    else if (route === 'student-slides') html = screens.studentSlides(c);
    else if (route === 'teacher') html = screens.teacherDashboard(c);
    else if (route === 'classes') html = screens.classes(c);
    else if (route === 'my-classes') html = screens.myClasses(c);
    else if (route === 'class-detail') html = screens.classDetail(c);
    else if (route === 'monitor') html = screens.monitor(c);
    else if (route === 'attendance') html = screens.attendance(c);
    else if (route === 'quiz-editor') html = screens.quizEditor(c);
    else if (route === 'announcements') html = screens.announcements(c);
    else if (route === 'presenting') html = screens.presenter(c);
    else if (route === 'messages' || route === 'teacher-messages') html = screens.messages(c);
    else if (route === 'groups-setup') html = screens.groupsSetup(c);
    else if (route === 'groups-preview' || route === 'groups-manual') html = screens.groupsPreview(c, route === 'groups-manual');
    else if (route === 'groups-open' || route === 'groups-monitor') html = screens.groupsOpen(c, route === 'groups-monitor');
    else if (route === 'whiteboard') html = screens.whiteboard(c);
    else if (route === 'loading') html = screens.loading(c);
    else if (route === 'empty') html = screens.empty(c);
    else if (roomRoutes.includes(route)) html = screens.room(c);
    else html = screens.extras(c);
    root.innerHTML = html + screens.demoTools(c);
    const frame = frames.find(f => f.route === route); root.dataset.frameId = frame?.id || '';
    root.dataset.route = route;
    document.title = (frame?.title.replace(/^\d+[a-z]? · /, '') || 'UIT Virtual Classroom') + ' | UIT Virtual Classroom';
    document.body.classList.toggle('reduce-motion', state.reducedMotion);
    const scene = root.querySelector('.room-scene');
    scene?.addEventListener('wheel', e => { e.preventDefault(); state.zoom = Math.max(1, Math.min(2, state.zoom + (e.deltaY < 0 ? .05 : -.05))); root.querySelector('.room').style.setProperty('--scene-zoom', state.zoom) }, { passive: false });
    let panStart = null;
    scene?.addEventListener('pointerdown', e => { panStart = { x: e.clientX, pan: state.pan }; e.target.setPointerCapture(e.pointerId) });
    scene?.addEventListener('pointermove', e => { if (panStart && state.camera === 'fpp') { state.pan = Math.max(-100, Math.min(100, panStart.pan + (e.clientX - panStart.x) * .3)); root.querySelector('.room').style.setProperty('--scene-pan', state.pan + 'px') } });
    scene?.addEventListener('pointerup', () => { panStart = null; save() });
    if (route === 'whiteboard') whiteboard = mountWhiteboard(document.getElementById('whiteboard-canvas'), state, textDialog, save);
    if (state.screenStream && document.getElementById('shared-screen')) document.getElementById('shared-screen').srcObject = state.screenStream;
    const chat = root.querySelector('.panel-content'); if (chat && root.querySelector('.chat-form')) chat.scrollTop = chat.scrollHeight;
    const thread = root.querySelector('.thread-body'); if (thread) thread.scrollTop = thread.scrollHeight;
    root.querySelector('.thumb.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (state.boardExpanded) { root.querySelector('.board-view')?.setAttribute('role', 'dialog'); root.querySelector('.board-view')?.setAttribute('aria-label', 'Nội dung trên bảng'); root.querySelector('.board-header button')?.focus() }
    // Giữ con trỏ trong ô đang soạn sau khi vẽ lại 
    if (focusName) { const el = root.querySelector(`[name="${CSS.escape(focusName)}"]`); if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.type !== 'file' && el.type !== 'checkbox') { el.focus(); try { el.setSelectionRange(caret, caret) } catch { } } }
    save();
}

function routeChanged() {
    const allowed = new Set([...frames.map(f => f.route), ...extraRoutes]);
    const requested = location.hash.replace(/^#\/?/, '').split('?')[0];
    const entry = document.body.dataset.entry || 'login';
    let next = allowed.has(requested) ? requested : entry;
    if (!isLoggedIn() && !['login', 'register', 'forgot'].includes(next)) next = 'login';
    
    const user = getCurrentUser();
    if (user) {
        const isTeacher = user.vai_tro === 'GIAO_VIEN'
        const studentOnly = ['student', 'prepare', 'avatar-studio', 'tasks',
            'submission', 'empty', 'messages', 'recordings', 'recording-list',
            'recording-player', 'student-slides', 'schedule', 'student-quiz', 'my-classes'];
        if (!isTeacher && teacherRoutes.includes(next)) next = 'student';
        if (isTeacher && studentOnly.includes(next)) next = 'teacher';
        if (next === 'prepare' && !state.pendingSessionId) {
            next = 'my-classes';
            toast('Vui lòng chọn buổi học')
        }
        if (next === 'controls' && !state.activeSessionId) {
            next = 'classes';
            toast('Vui lòng chọn buổi học')
        }
    }
        
    previousRoute = route || next;
    route = next;
    if (route !== 'recording-player') state.recordingPlaying = false;
    if (route === 'student-slides') {
        state.studentSlideReturn = ['classroom', 'fpp', 'board', 'chat', 'participants'].includes(previousRoute) ? previousRoute : 'classroom';
        if (state.studentSlideFollow) state.studentSlideIndex = state.slideIndex;
    }
    state.panel = state.nextPanel; state.nextPanel = null; state.panelForced = false; state.boardExpanded = false; state.panelOpen = true;
    if (['group-room', 'group-chat', 'group-presenting', 'tasks', 'submission'].includes(route)) { state.inGroup = true; if (!['group', 'group-board'].includes(state.camera)) state.camera = 'group' }
    if (['classroom', 'fpp', 'board', 'participants', 'chat', 'quiz', 'presenting', 'controls', 'teacher-board'].includes(route)) state.inGroup = false;
    if (['classroom', 'participants', 'chat', 'quiz', 'controls', 'teacher-board'].includes(route)) state.camera = '2.5d';
    if (route === 'fpp') state.camera = 'fpp';
    if (route === 'board') state.camera = 'board';
    if (route === 'group-room') state.camera = 'group';
    if (route === 'group-presenting') state.camera = 'group-board';
    if (route === 'group-chat') state.panel = 'chat';
    if (route === 'tasks') state.panel = 'tasks';
    if (route === 'submission') state.panel = 'files';
    if (route === 'participants') { state.handRaised = true; state.panel = 'people' }
    if (route === 'teacher-board') state.panel = 'people';
    if (route === 'controls') state.panel ??= 'controls';
    if (route === 'quiz') { state.quizSeconds = state.quizDuration; state.quizAnswered = false; state.answer = null }
    if (route === 'recall') { state.recallSeconds = null; state.recallOrigin = previousRoute }
    if (route === 'ended') state.sessionEnded = true;
    if (route === 'classes') loadLop();
    if (route === 'my-classes') loadLop();
    if (route === 'class-detail') loadChiTiet();
    if (route === 'student') loadLop();
    if (route === 'teacher') loadLop();
    if (route === 'avatar-studio') loadAvatar();
    if (['classroom', 'fpp', 'controls'].includes(route) && state.activeSessionId) loadSessionParticipants(state.activeSessionId);
    if(roomRoutes.includes(route) && state.activeSessionId){
        const token = getCurrentUser()?.access_token;
        if(token)
            connectRoom(state.activeSessionId, token, xuLyTN);
    }
    else 
        closeRoom();
    render(); window.scrollTo(0, 0);
}

function camera(value) {
    if (value === 'group' && !state.inGroup) { toast('Group View chỉ dùng trong phòng thảo luận nhóm.'); return }
    if (state.boardExpanded) state.boardExpanded = false;
    state.camera = value; state.panelForced = false;
    render();
}
function moveStudent(id, groupId) {
    state.groups.forEach(g => { g.members = g.members.filter(s => s !== id) });
    const target = state.groups.find(g => g.id === Number(groupId));
    if (target) target.members.push(id);
    save(); render();
}
function captureQuiz(form) { state.quizTitle = String(form.get('title') || state.quizTitle); state.quizQuestion = String(form.get('question') || state.quizQuestion); state.quizOptions = state.quizOptions.map((v, i) => String(form.get('option' + i) || v)); state.quizCorrect = Number(form.get('correct') ?? state.quizCorrect); state.quizDuration = Number(form.get('duration') || 45) }
function openQuiz() { state.answer = null; state.quizIndex = 0; state.quizSeconds = state.quizDuration; state.quizAnswered = false; go('quiz') }
function stopShare() { if (state.screenStream) { state.screenStream.getTracks().forEach(t => t.stop()); state.screenStream = null } }
const sizeLabel = size => size > 1024 * 1024 ? (size / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(size / 1024)) + ' KB';

function seekRecording(seconds) {
    const { duration } = currentRecording(state.recordingId);
    state.recordingPosition = Math.min(duration, Math.max(0, seconds));
    const timer = root.querySelector('[data-recording-time]');
    const slider = root.querySelector('[name="recording-position"]');
    if (timer) timer.textContent = recordingTime(state.recordingPosition);
    if (slider) slider.value = Math.floor(state.recordingPosition);
    save();
}

async function action(command, element) {
    const [key, ...parts] = command.split(':'); const value = parts.join(':');
    switch (key) {
        case 'role':
            state.role = value === 'teacher' ? 'teacher' : 'student';
            state.sessionEnded = false;
            go(value === 'teacher' ? 'teacher' : 'student');
            break;
        case 'logout':
            state = fresh();
            await logout();
            sessionStorage.removeItem(STORE);
            state.role = 'student';
            closeRoom();
            go('login'); break;
        case 'change-password':
            dialog('Đổi mật khẩu', field('Mật khẩu cũ', 'mkCu', '', 'password', 'required') +
                field('Mật khẩu mới', 'mkMoi', '', 'password', 'required minlength="8"'),
                async form => {
                try{
                    await doiMK(String(form.get('mkCu')), String(form.get('mkMoi')));
                    localStorage.removeItem('virtualClassUser');
                    state = fresh();
                    sessionStorage.removeItem(STORE);
                    toast('Đổi mật khẩu thành công');
                    go('login')
                }catch(err){
                    toast(err.message);
                }
            });
            break;
        case 'sso': toast('Microsoft SSO chưa được kết nối.'); break;
        case 'notifications': dialog('Thông báo', '<p>Slide bài 5 đã cập nhật.</p><p>Các nhóm chuẩn bị nộp kết quả trước 09:30.</p><p>Nhóm 1 gửi yêu cầu trình chiếu.</p><p class="muted" style="margin-top:14px">Nội dung mẫu trong demo giao diện.</p>'); break;
        case 'reset-demo': stopShare(); state = fresh(); state.screenStream = null; sessionStorage.removeItem(STORE); go('login'); toast('Đã đặt lại kịch bản demo.'); break;
        case 'toggle-nav': state.navCollapsed = !state.navCollapsed; render(); break;
        case 'prepare-camera': state.defaultCamera = Number(value); render(); break;
        case 'avatar': state.avatarStyle = value; render(); break;
        case 'avatar-category': state.avatarCategory = Number(value); render(); break;
        case 'avatar-cycle': {
            const visible = avatarPresets.filter(p => !state.avatarCategory || p.categories.includes(state.avatarCategory));
            const index = visible.findIndex(p => p.name === state.avatarStyle);
            const next = index < 0 ? (Number(value) > 0 ? 0 : visible.length - 1) : (index + Number(value) + visible.length) % visible.length;
            state.avatarStyle = visible[next].name; render(); break;
        }
        case 'avatar-hair': state.hair = value; render(); break;
        case 'hair-color': state.hairColor = value; render(); break;
        case 'shirt': state.shirtColor = value; render(); break;
        case 'save-avatar': {
            const preset = avatarPresets.find(p => p.name === state.avatarStyle)
            if (!preset?.model) { toast('Không thể lưu nhân vật.'); break; }
            try {
                await luuAvatar({
                    mau_nhan_vat: preset.model,
                    kieu_toc: hairIds[state.hair] ?? null,
                    mau_toc: state.hairColor,
                    deo_kinh: state.glasses,
                });
                toast('Đã lưu!');
            } catch (err) {
                toast(err.message);
            }
        } break;
        case 'enter-room': 
            if (state.pendingSessionId != null) {
                try {
                    await thamGia(state.pendingSessionId, state.selectedSeat ?? null);
                    state.activeSessionId = state.pendingSessionId;
                    state.pendingSessionId = null;
                } catch (err) {
                    if (err.status === 409 && err.message.includes('đang ở trong buổi')) {
                        state.activeSessionId = state.pendingSessionId;
                        if (state.selectedSeat !== null) {
                            try {
                                await doiGhe(state.activeSessionId, state.selectedSeat);
                            } catch(err) {
                                toast(err.message);
                                state.selectedSeat = null;
                            }
                        }
                        state.pendingSessionId = null;
                    }
                    else {
                        toast(err.message);
                        state.selectedSeat = null;
                        await loadSessionParticipants(state.pendingSessionId);
                        break;
                    }
                }
                returnAfterLoading = state.defaultCamera === 1 ? 'fpp' : 'classroom';
                state.loadingProgress = 64;
                state.inGroup = false;
                state.sessionEnded = false;
                go('loading');
            } else {
                toast('Bạn chưa chọn buổi học');
                go('my-classes');
            }
            break;
        case 'complete-loading': go(returnAfterLoading); break;
        case 'open-class': state.classCode = 'IT003.P' + value; state.sessionEnded = false; state.inGroup = false; go('controls'); toast(`Đã mở buổi IT003.P${value} trong demo.`); break;
        case 'class-filter': state.classFilter = Number(value); render(); break;
        case 'filter-classes': dialog('Lọc môn học', '<p>Ba lớp IT003.P11, IT003.P12 và IT003.P13 đều thuộc môn Cấu trúc dữ liệu và giải thuật trong học kỳ demo.</p>'); break;
        case 'class-settings': toast('Đang xem cài đặt lớp IT003.P' + value); break;
        case 'create-class':
            dialog('Tạo lớp mới', field('Tên lớp', 'tenLop', '', 'text', 'required maxlength="100"'), async form => {
                try {
                    const lop = await taoLop(String(form.get('tenLop')).trim());
                    toast('Đã tạo lớp. Mã mời: ' + lop.ma_moi);
                    loadLop();
                } catch (err) {
                    toast(err.message);
                }
            });
            break;
        case 'join-class':
            dialog('Tham gia lớp', field('Mã mời', 'maMoi', '', 'text', 'required minlength="6" maxlength="6"'), async form => {
                try {
                    const lop = await thamGiaLop(String(form.get('maMoi')).trim().toUpperCase());
                    toast('Đã vào lớp ' + lop.ten_lop);
                    loadLop();
                } catch (err) {
                    toast(err.message);
                }
            });
            break;
        case 'rename-class':
            if(!state.classDetail) break;
            dialog('Đổi tên lớp', field('Tên lớp mới', 'tenLop', state.classDetail.ten_lop, 'text', 'required maxlength="100"'), async form => {
                try{
                    const lop = await doiTenLop(state.classDetail.ma_lop, String(form.get('tenLop')).trim());
                    toast('Đổi tên thành công');
                    state.classDetail = lop;
                    state.lopHienTai = lop;
                    render();
                }catch (err) {
                    toast(err.message)
                }
            });
            break;
        case 'regen-code':
            if(!state.classDetail) break;
            dialog('Reset mã mời', '<p>Bạn có chắc muốn đổi mã mời ? </p>', async form => {
                try{
                    const lop = await doiMaMoi(state.classDetail.ma_lop);
                    toast('Reset mã mời thành công')
                    state.classDetail = lop;
                    state.lopHienTai = lop;
                    render();
                }catch(err){
                    toast(err.message);
                }
            });
            break;
        case 'delete-class':
            if (!state.classDetail) break;
            dialog('Xóa lớp ' + state.classDetail.ten_lop + '?', '<p>Không thể hoàn tác sau khi đã xóa.</p>', async () => {
                try {
                    await xoaLop(state.classDetail.ma_lop);
                    toast('Đã xóa lớp.');
                    state.classDetail = null;
                    state.lopHienTai = null;
                    go('classes');          
                } catch (err) {
                    toast(err.message);
                }
            });
            break;
        case 'kick-member':
            if (!state.classDetail) break;
            dialog('Xóa sinh viên?', '<p>Bạn có chắc muốn xóa sinh viên này khỏi lớp?</p>', async () => {
                try {
                    await xoaTVien(state.classDetail.ma_lop, value);  
                    toast('Đã xóa sinh viên.');
                    loadChiTiet();          
                } catch (err) {
                    toast(err.message);
                }
            });
            break;
        case 'leave-class':
            if (!state.classDetail) break;
            dialog('Rời lớp?', '<p>Bạn có chắc muốn rời khỏi lớp này?</p>', async () => {
                try {
                    await roiLop(state.classDetail.ma_lop);
                    toast('Đã rời khỏi lớp.');
                    state.classDetail = null;
                    state.lopHienTai = null;
                    go('my-classes');      
                } catch (err) {
                    toast(err.message);
                }
            });
            break;
        case 'create-session':
            if (!state.classDetail) break;
            try {
                await taoBuoiHoc(state.classDetail.ma_lop, false);
                toast('Đã mở buổi học mới');
                await loadChiTiet();
            } catch (err) {
                toast(err.message);
            }
            break;
        case 'start-session':
            if (!value) break;
            try {
                await batDau(value);
                toast('Buổi học đã bắt đầu');
                await loadChiTiet();
            } catch (err) {
                toast(err.message);
            }
            break;
        case 'end-session':
            {const maBuoi = value || state.activeSessionId;
            if (!maBuoi) break;
            dialog('Kết thúc buổi học', '<p>Bạn có chắc muốn kết thúc buổi học ?</p>', async () => {
                try {
                    await ketThuc(maBuoi);
                    send({type: 'session_ended'});
                    closeRoom();
                    toast('Đã kết thúc buổi học');
                    if (state.activeSessionId === maBuoi) state.activeSessionId = null;
                    if (route === 'class-detail') await loadChiTiet();
                    else {
                        stopShare();
                        state.sessionEnded = true;
                        go('ended');
                    }
                } catch (err) {
                    toast(err.message);
                }
            })}
            break;
        case 'join-session':
            if (!value) break;
            if(!teacher()){
                state.pendingSessionId = value;
                state.selectedSeat = null;
                state.sessionParticipants = [];
                go('prepare');
                await loadSessionParticipants(value);
                break;
            }
            try {
                await thamGia(value, null);
                state.activeSessionId = value;
                go(teacher() ? 'controls' : 'classroom');
            } catch (err) {
                if (err.status === 409 && err.message.includes('đang ở trong buổi')) {
                    state.activeSessionId = value;
                    go(teacher() ? 'controls' : 'classroom');
                } else {
                    toast(err.message);
                }
            }
            break;
        case 'pick-seat':
            {
                if (!value) break;
                const seat = Number(value);
                state.selectedSeat = state.selectedSeat === seat ? null : seat;
                render();
                break;
            }
        case 'change-seat':
            {
                if (!state.activeSessionId || teacher()) break;
                await loadSessionParticipants(state.activeSessionId);
                const me = getCurrentUser()?.ma_nguoi_dung;
                const taken = new Set((state.sessionParticipants).filter(p => p.ma_nguoi_dung !== me && p.so_ghe !== null).map((p) => p.so_ghe));
                const option = [
                    `<option value="" ${state.selectedSeat === null ? 'selected' : ''}>Chưa chọn</option>`
                ]
                for (let i = 1; i <= 30; i++) {
                    const busy = taken.has(i);
                    const mine = state.selectedSeat === i;
                    option.push(
                        `<option value="${i}" ${busy ? 'disabled' : ''} 
                            ${mine ? 'selected' : ''}>Ghế 
                            ${i}${busy ? ' (đã có người ngồi)' : mine ? ' (hiện tại)' : ''}
                        </option>`
                    )
                }
                dialog('Đổi chỗ ngồi',
                    `<label class="field"><span>Chọn ghế (1-30)</span>
                        <select name="so_ghe">${option.join('')}</select>
                    </label>`, async form => {
                    const a = form.get('so_ghe') === "" ? null : Number(form.get('so_ghe'));
                    try {
                        await doiGhe(state.activeSessionId, a);
                        send({type: 'participants_updated'});
                        state.selectedSeat = a;
                        await loadSessionParticipants(state.activeSessionId);
                        toast('Đã đổi ghế');
                    } catch (err) {
                        toast(err.message);
                        await loadSessionParticipants(state.activeSessionId);
                    }
                })
            } break;
        case 'inspect-student':
            {
                const s = students.find(s => s.id === value);
                dialog(s.name, `<p>MSSV ${s.id}</p><p>Mức tham gia demo: ${s.participation}%</p><p>Trạng thái tương tác không phải đánh giá học viên.</p>`);
                break
            }
        case 'attendance-filter': state.attendanceFilter = Number(value); render(); break;
        case 'attendance-class': state.attendanceClass = Number(value); render(); if (Number(value) !== 1) toast('Demo chỉ có danh sách mẫu của IT003.P12.'); break;
        case 'mark': state.attendance[parts[0]] = Number(parts[1]); state.attendanceConfirmed = false; render(); break;
        case 'confirm-attendance': state.attendanceConfirmed = true; render(); toast('Đã xác nhận điểm danh trong demo.'); break;
        case 'export-attendance': download('diem-danh-demo.csv', '﻿MSSV,Họ tên,Trạng thái\r\n' + students.map((s, i) => `${s.id},${s.name},${['Có mặt', 'Vắng', 'Có phép'][state.attendance[s.id] ?? (i < 28 ? 0 : 1)]}`).join('\r\n'), 'text/csv;charset=utf-8'); break;
        case 'preview-slide': dialog('Slide bài 5 · Xem thử', screens.bstSlide()); break;
        case 'quiz-mode': state.quizMode = value; render(); break;
        case 'quiz-level': state.quizLevel = Number(value); render(); break;
        case 'generate-quiz': if (!state.quizDoc) { toast('Tải lên tài liệu trước khi tạo câu hỏi.'); break } state.quizGenerating = true; render(); setTimeout(() => { state.quizGenerating = false; state.quizTitle = 'Kiểm tra nhanh · Chèn nút trên BST'; state.quizQuestion = 'Chèn lần lượt 50, 30, 70, 20, 40 vào BST rỗng. Duyệt LNR cho kết quả nào?'; state.quizMode = 'manual'; render(); toast('Đã tạo bộ câu hỏi mẫu từ tài liệu (Demo). Hãy kiểm tra trước khi phát.') }, 900); break;
        case 'publish-quiz': { const f = document.getElementById('quiz-editor'); if (f) { if (!f.reportValidity()) break; captureQuiz(new FormData(f)) } openQuiz(); break }
        case 'preview-quiz': { const f = document.getElementById('quiz-editor'); if (f) captureQuiz(new FormData(f)); openQuiz(); break }
        case 'add-option': { const f = document.getElementById('quiz-editor'); if (f) captureQuiz(new FormData(f)); if (state.quizOptions.length < 8) { state.quizOptions.push('Đáp án mới'); render() } else toast('Tối đa 8 đáp án.'); break }
        case 'remove-option': if (state.quizOptions.length > 2) { captureQuiz(new FormData(document.getElementById('quiz-editor'))); state.quizOptions.splice(Number(value), 1); state.quizCorrect = Math.min(state.quizCorrect, state.quizOptions.length - 1); render() } else toast('Cần ít nhất hai đáp án.'); break;
        case 'launch-quiz': openQuiz(); break;
        case 'close-quiz': go(teacher() ? 'controls' : 'classroom'); break;
        case 'announcement-target': toast('Đích thông báo mẫu: IT003.P12 và các phòng thảo luận.'); break;
        case 'schedule-announcement': dialog('Lên lịch thông báo', field('Thời điểm gửi', 'time', '', 'datetime-local', 'required'), () => toast('Đã lưu lịch trong kịch bản demo. Chưa có dịch vụ gửi thông báo.')); break;
        case 'group-method': state.groupMethod = value; render(); break;
        case 'download-group-template': download('mau-phan-nhom.csv', groupTemplate(), 'text/csv;charset=utf-8'); break;
        case 'reshuffle': { const ids = state.groups.flatMap(g => g.members); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[ids[i], ids[j]] = [ids[j], ids[i]] } state.groups.forEach((g, i) => { g.members = ids.filter((_, n) => n % state.groups.length === i) }); render(); break }
        case 'create-rooms': if (state.groups.some(g => !g.members.length)) { toast('Có nhóm chưa có thành viên. Hãy chỉnh danh sách trước.'); break } state.groupEnd = Date.now() + state.groupMinutes * 60_000; state.sessionEnded = false; go('groups-open'); toast('Đã tạo phòng trong demo. Chưa kết nối thoại thật.'); break;
        case 'join-group': state.currentGroup = Number(value); state.inGroup = true; state.camera = 'group'; go('group-room'); break;
        case 'message-group': state.currentGroup = Number(value); state.inGroup = true; go('group-chat'); break;
        case 'listen-group': toast('Đang nghe Nhóm ' + value + ' ở chế độ chỉ nghe (Demo).'); break;
        case 'move-members': go('forbidden'); break;
        case 'extend-groups': state.groupEnd = (state.groupEnd || Date.now() + 702_000) + 300_000; render(); toast('Đã thêm 5 phút cho vòng thảo luận demo.'); break;
        case 'broadcast': textDialog('Gửi thông báo', 'Nội dung thông báo', v => { state.groupMessages.push({ event: true, text: 'Giảng viên: “' + v + '”' }); state.announcements.unshift(v); toast('Đã thêm thông báo vào kịch bản demo.'); save() }); break;
        case 'request-help': if (state.helpRequested) { toast('Nhóm đang chờ giảng viên hỗ trợ.'); break } state.helpRequested = true; render(); toast('Đã gửi lời mời giảng viên vào phòng nhóm (Demo).'); break;
        case 'review-submission': dialog('Bài nộp Nhóm ' + value, '<p>Bài nộp minh họa · chưa có tệp trên máy chủ.</p><label class="field" style="margin-top:16px"><span>Nhận xét</span><textarea name="feedback" required></textarea></label>', () => toast('Đã lưu nhận xét trong demo.')); break;
        case 'grade': dialog('Chấm bài nộp', field('Điểm (0–10)', 'score', '', 'number', 'required min="0" max="10" step="0.25"') + '<label class="field" style="margin-top:16px"><span>Nhận xét</span><textarea name="feedback"></textarea></label>', () => { state.graded = [...new Set([...(state.graded || []), Number(value)])]; render(); toast('Đã lưu điểm trong demo.') }); break;
        case 'share-material': toast('Đã chia sẻ tài liệu vào kênh lớp (Demo).'); break;
        case 'upload-material': toast('Chọn tệp tải lên sẽ có khi kết nối kho tài liệu. Demo chưa lưu tệp.'); break;
        case 'recording-class': state.recordingClass = recordingClass(value).code; go('recording-list'); break;
        case 'play-recording': {
            const lesson = recordings.find(r => r.id === Number(value) && r.ready);
            if (!lesson) break;
            state.recordingClass = 'IT003.P12'; state.recordingId = lesson.id; state.recordingPosition = 0; state.recordingPlaying = false; go('recording-player'); break;
        }
        case 'recording-toggle':
            if (state.recordingPosition >= currentRecording(state.recordingId).duration) state.recordingPosition = 0;
            state.recordingPlaying = !state.recordingPlaying; render();
            root.querySelector('.recording-stage')?.focus();
            break;
        case 'recording-seek': seekRecording(Number(value)); break;
        case 'recording-skip': seekRecording(state.recordingPosition + Number(value)); break;
        case 'recording-mute': state.recordingMuted = !state.recordingMuted; render(); root.querySelector('.recording-stage')?.focus(); break;
        case 'recording-fullscreen':
            if (document.fullscreenElement) await document.exitFullscreen();
            else if (root.requestFullscreen) await root.requestFullscreen();
            break;
        case 'student-slide-follow':
            state.studentSlideFollow = !state.studentSlideFollow;
            if (state.studentSlideFollow) state.studentSlideIndex = state.slideIndex;
            render(); break;
        case 'student-slide': {
            if (state.studentSlideFollow) break;
            const index = value === 'prev' ? state.studentSlideIndex - 1 : value === 'next' ? state.studentSlideIndex + 1 : Number(value);
            state.studentSlideIndex = Math.max(1, Math.min(slides.length, index)); render(); break;
        }
        case 'student-slide-zoom': state.studentSlideZoom = value === 'reset' ? 100 : Math.max(80, Math.min(150, state.studentSlideZoom + Number(value))); render(); break;
        case 'student-slide-thumbs': state.studentSlideThumbs = !state.studentSlideThumbs; render(); break;
        case 'task-filter': state.taskFilter = value; render(); break;
        case 'toggle-task-form': state.taskFormOpen = !state.taskFormOpen; render(); if (state.taskFormOpen) root.querySelector('[name="task-title"]')?.focus(); break;
        case 'assign-task': state.panel = 'tasks'; state.taskFormOpen = true; state.panelOpen = true; render(); root.querySelector('[name="task-title"]')?.focus(); break;
        case 'delete-file': if (state.submitted) break; state.files.splice(Number(value), 1); state.uploadErrors = []; render(); break;
        case 'draw-tool': state.drawTool = value; root.querySelectorAll('[data-action^="draw-tool:"]').forEach(n => { const active = n.dataset.action === command; n.classList.toggle('primary', active); n.setAttribute('aria-pressed', active) }); break;
        case 'draw-color': { state.drawColor = value; root.querySelectorAll('.swatch').forEach(n => { const on = n.dataset.action === command; n.classList.toggle('selected', on); n.setAttribute('aria-pressed', on) }); const picker = root.querySelector('[name="draw-color"]'); if (picker) picker.value = value; break }
        case 'undo-drawing': whiteboard?.undo(); break;
        case 'clear-drawing': dialog('Xóa nội dung bảng trắng?', '<p>Thao tác chỉ ảnh hưởng tới bảng trắng demo trên trình duyệt này.</p>', () => whiteboard?.clear()); break;
        case 'export-whiteboard': { const url = whiteboard?.export(); if (url) { const a = document.createElement('a'); a.href = url; a.download = 'bang-trang-nhom-' + state.currentGroup + '.png'; a.click() } break }
        case 'camera': camera(value); break;
        case 'zoom-in': state.zoom = Math.min(2, state.zoom + .1); render(); break;
        case 'zoom-out': state.zoom = Math.max(1, state.zoom - .1); render(); break;
        case 'reset-camera': state.zoom = 1; state.pan = 0; render(); break;
        case 'expand-board': if (!state.boardExpanded) { boardCamera = state.camera; state.boardExpanded = true } else { state.boardExpanded = false; state.camera = boardCamera } render(); break;
        case 'previous-slide': case 'next-slide': toast('Slide trên bảng đồng bộ theo giảng viên trong demo.'); break;
        case 'toggle-mic': state.micro = !state.micro; render(); toast(state.micro ? 'Micro đã bật trong demo; chưa truyền âm thanh.' : 'Đã tắt micro trong demo.'); break;
        case 'toggle-cam': state.camOn = !state.camOn; render(); toast(state.camOn ? 'Camera đã bật trong demo; chưa truyền hình ảnh.' : 'Đã tắt camera trong demo.'); break;
        case 'toggle-record': state.recording = !state.recording; render(); toast(state.recording ? 'Bắt đầu ghi hình (mô phỏng, chưa tạo bản ghi).' : 'Đã dừng ghi hình (mô phỏng).'); break;
        case 'raise-hand': state.handRaised = !state.handRaised; if (state.handRaised && !state.inGroup) { state.panel = 'people'; state.panelForced = true; state.panelOpen = true } render(); if (state.inGroup) toast(state.handRaised ? 'Bạn đã giơ tay trong nhóm.' : 'Đã hạ tay.'); break;
        case 'panel': state.panel = value; state.panelForced = true; state.panelOpen = true; render(); break;
        case 'toggle-panel': { const visible = !!root.querySelector('.room-panel'); state.panelOpen = !visible; state.panelForced = !visible; render(); root.querySelector(visible ? '[data-action="toggle-panel"]' : '.room-panel [role=tab][aria-selected=true]')?.focus(); break }
        case 'reactions': if (state.inGroup) { toast('Đã gửi 👍 tới nhóm (Demo).'); break } state.panel = 'people'; state.panelForced = true; state.panelOpen = true; render(); break;
        case 'reaction': toast('Đã chọn biểu cảm ' + value + ' trong demo.'); break;
        case 'invite': toast('Đã mô phỏng lời mời phát biểu. Người học tự bật micro.'); break;
        case 'queue-more': dialog('Tùy chọn hàng chờ', '<p>Chuyển xuống cuối hàng, bỏ khỏi hàng chờ hoặc nhắn riêng sẽ có khi kết nối máy chủ lớp học.</p>'); break;
        case 'invite-board': toast('Đã mô phỏng lời mời xem bảng.'); break;
        case 'mute-all': state.micro = false; toast('Đã mô phỏng tắt micro cả lớp.'); break;
        case 'lock-chat': state.chatLocked = !state.chatLocked; render(); toast(state.chatLocked ? 'Chat lớp đã khóa trong demo.' : 'Chat lớp đã mở trong demo.'); break;
        case 'praise': toast('👏 Giảng viên đã gửi lời khen trong demo.'); break;
        case 'pin-group': toast('Đã ghim ghi chú trong demo.'); break;
        case 'attach-file': toast('Đính kèm tệp sẽ dùng kho tài liệu lớp khi kết nối máy chủ (Demo).'); break;
        // Trình chiếu (frame 16)
        case 'slide': { const n = value === 'prev' ? (state.slideIndex || 7) - 1 : value === 'next' ? (state.slideIndex || 7) + 1 : Number(value); state.slideIndex = Math.max(1, Math.min(15, n)); render(); break }
        case 'toggle-thumbs': state.hideThumbs = !state.hideThumbs; render(); break;
        case 'toggle-presenter-panel': state.presenterPanel = state.presenterPanel === false; render(); break;
        case 'presenter-tab': state.presenterTab = value; state.presenterPanel = true; render(); break;
        case 'present-source': if (value === 'slide') { stopShare(); render() } else if (!state.screenStream) await action('share-screen'); break;
        case 'approve-present': state.presentRequest = 'approved'; render(); toast('Đã cho phép Nhóm 1 trình chiếu (Demo). Nội dung của nhóm sẽ thay slide hiện tại khi kết nối máy chủ.'); break;
        case 'reject-present': state.presentRequest = 'rejected'; render(); toast('Đã từ chối yêu cầu trình chiếu.'); break;
        case 'open-class-chat': state.nextPanel = 'chat'; go('controls'); break;
        case 'share-screen':
            if (state.screenStream) { stopShare(); render(); break }
            if (!navigator.mediaDevices?.getDisplayMedia) { toast('Trình duyệt chưa hỗ trợ chia sẻ màn hình tại địa chỉ này.'); break }
            try { state.screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); state.screenStream.getVideoTracks()[0].addEventListener('ended', () => { state.screenStream = null; render(); toast('Đã dừng chia sẻ trên thiết bị này.') }); if (route !== 'presenting') state.boardExpanded = true; render(); toast('Chỉ xem trước trên thiết bị này; chưa phát tới người học.') } catch (e) { toast(e.name === 'NotAllowedError' ? 'Bạn chưa chọn nguồn hoặc chưa cấp quyền chia sẻ.' : 'Không mở được nguồn chia sẻ. Hãy thử lại.') }
            break;
        // Tin nhắn lớp học (frame 49 · 55)
        case 'conversation': state.activeConversation = value; state.readConversations = [...new Set([...(state.readConversations || []), value])]; render(); break;
        case 'conv-filter': state.convFilter = value; render(); break;
        case 'toggle-info': state.infoOpen = state.infoOpen === false; render(); break;
        case 'template': state.dmDraft = quickTemplates[Number(value)] + ': '; render(); root.querySelector('[name=dm]')?.focus(); break;
        case 'emoji': { const t = root.querySelector('[name=dm]'); if (t) { t.value += '🙂'; state.dmDraft = t.value; t.focus() } break }
        case 'more-tools': case 'search-thread': toast('Tính năng sẽ có khi kết nối máy chủ tin nhắn (Demo).'); break;
        case 'pin-message': case 'unpin': toast('Chỉ giảng viên được ghim tin nhắn (Demo).'); break;
        case 'return-class': state.inGroup = false; state.camera = '2.5d'; go(teacher() ? 'controls' : 'classroom'); break;
        case 'leave-room':
            dialog(teacher() ? 'Rời phòng học?' : 'Rời lớp học?', '<p>Bạn có thể quay lại lớp từ trang tổng quan. Buổi học vẫn tiếp tục.</p>', async () => {
                if (state.activeSessionId) {
                    try {
                        await roiBuoi(state.activeSessionId);
                        state.activeSessionId = null;
                        state.selectedSeat = null;
                        state.sessionParticipants = [];
                    } catch (err) {
                        toast(err.message);
                    }
                }
                stopShare();
                closeRoom();
                state.inGroup = false;
                go(teacher() ? 'teacher' : 'student');
            }); break;
        case 'cancel-recall': state.recallSeconds = null; go(['groups-monitor', 'groups-open', 'group-room', 'group-chat'].includes(state.recallOrigin) ? state.recallOrigin : 'groups-monitor'); break;
        case 'confirm-recall': if (state.recallSeconds === null) { state.recallSeconds = 10; render() } break;
        case 'recover-room': if (state.sessionEnded) go('ended'); else go(state.inGroup ? 'group-room' : teacher() ? 'controls' : 'classroom'); break;
        case 'fallback-2d': state.fallback2D = true; go(state.inGroup ? 'group-room' : 'classroom'); break;
        case 'overview': go(teacher() ? 'teacher' : 'student'); break;
        case 'rate-session':
            dialog('Đánh giá buổi học',
                `<label class="field"><span>Mức hài lòng</span><select name="rating"><option>5 · Rất tốt</option><option>4 · Tốt</option><option>3 · Bình thường</option><option>2 · Cần cải thiện</option><option>1 · Chưa hài lòng</option></select></label><label class="field" style="margin-top:16px"><span>Góp ý</span><textarea name="comment"></textarea></label>`, () => toast('Cảm ơn bạn! Đã lưu đánh giá trong demo.')); break;
    }
    save();
}

root.addEventListener('click', e => {
    const target = e.target.closest('[data-action]');
    if (target) { if (target.disabled || target.getAttribute('aria-disabled') === 'true') return; e.preventDefault(); action(target.dataset.action, target).catch(error => { console.error(error); toast('Không hoàn tất được thao tác. Bạn hãy thử lại.'); }); return }
    const demo = e.target.closest('[data-demo-route]');
    if (demo) { state.panel = null; root.querySelector('.demo-tools')?.removeAttribute('open') }
});

root.addEventListener('submit', async e => {
    const form = e.target.closest('[data-form]'); if (!form) return; e.preventDefault();
    const data = new FormData(form); const name = form.dataset.form;
    const error = form.querySelector('.form-error'); if (error) error.textContent = '';
    try {
        if (name === 'login') {
            const username = String(data.get('username')).trim();
            if (!username) throw Error('Tên đăng nhập không được để trống !!!');
            const password = String(data.get('password'));
            await login(username, password);
            await loadProfile();
            go(state.role);
        } else if (name === 'register') {
            const password = String(data.get('password'));
            if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) throw Error('Mật khẩu cần có cả chữ và số.');
            if (!String(data.get('email')).endsWith('@gm.uit.edu.vn')) throw Error('Dùng email trường @gm.uit.edu.vn.');
            const hoTen = String(data.get('lastName')).trim() + ' ' + String(data.get('firstName')).trim();
            await register(String(data.get('studentId')).trim(), hoTen, String(data.get('email')).trim(), password)
            toast('Đăng ký thành công !')
            state.email = String(data.get('studentId')).trim();
            go('login');
        } else if (name === 'forgot') {
            const email = String(data.get('email')); state.email = email; document.getElementById('reset-notice').innerHTML = `<div class="notice success">✓ Demo: đã mô phỏng yêu cầu cho ${esc(email)}. Chưa gửi email thật.</div>`;
        } else if (name === 'profile') {
            const phone = String(data.get('so_dien_thoai') || '').trim(); 
            if (phone && !/^[0-9 +]{9,15}$/.test(phone))
                 throw Error('Số điện thoại chỉ gồm chữ số, dấu cách hoặc dấu +.');
            const hoTen = String(data.get('ho_ten') || '').trim()
            const payload = state.role === 'teacher' ? {ho_ten: hoTen, email: String(data.get('email') || '').trim() || null, so_dien_thoai: phone || null, chuyen_mon: String(data.get('chuyen_mon')|| '').trim() || null}
                                                     : {ho_ten: hoTen, so_dien_thoai: phone || null, ngay_sinh: String(data.get('ngay_sinh') || '').trim() || null, dia_chi: String(data.get('dia_chi') || '').trim() || null};
            await capNhatHS(state.role, payload);
            state.hair = String(data.get('hair')); 
            state.glasses = data.has('glasses'); 
            state.reducedMotion = data.has('reducedMotion'); 
            save(); 
            await loadProfile()
            toast('Đã lưu hồ sơ'); 
            render();
        } else if (name === 'quiz-editor') { captureQuiz(data); save(); openQuiz() }
        else if (name === 'announcement') {
            if (data.has('email')) throw Error('Gửi email chưa được kết nối. Bỏ lựa chọn này để mô phỏng thông báo trong lớp.');
            const text = String(data.get('message')).trim(); if (!text) throw Error('Nhập nội dung thông báo.');
            state.announcementDraft = text; state.announcements.unshift(text); state.classMessages.push({ name: teacherName, initial: 'H', role: 'Giảng viên', time: now(), text }); toast('Đã thêm thông báo vào demo. Chưa phát tới người dùng khác.'); render();
        } else if (name === 'groups-setup') {
            state.groupCount = Number(data.get('groupCount')); state.groupMinutes = Number(data.get('groupDuration'));
            if (!(state.groupCount >= 1 && state.groupCount <= 30)) throw Error('Số nhóm cần trong khoảng 1–30.');
            if (state.groupMethod === 'excel') {
                if (state.importErrors.length) throw Error('Sửa lỗi trong danh sách Excel trước khi xem trước.');
                if (!state.imported) throw Error('Chọn một file Excel hoặc CSV hợp lệ.');
            } else if (state.groupMethod === 'saved') { state.groups = defaultGroups(); state.groupCount = state.groups.length }
            else {
                let ids = students.map(s => s.id);
                if (state.groupMethod === 'random') for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[ids[i], ids[j]] = [ids[j], ids[i]] }
                if (state.groupMethod === 'balanced') ids = students.toSorted((a, b) => b.participation - a.participation).map(s => s.id);
                state.groups = Array.from({ length: state.groupCount }, (_, i) => ({ id: i + 1, topic: topics[i % topics.length], members: [] }));
                ids.forEach((id, i) => { const cycle = Math.floor(i / state.groupCount); const pos = state.groupMethod === 'balanced' && cycle % 2 ? state.groupCount - 1 - i % state.groupCount : i % state.groupCount; state.groups[pos].members.push(id) });
            }
            go(state.groupMethod === 'manual' ? 'groups-manual' : 'groups-preview');
        } else if (name === 'chat') {
            if (state.chatLocked && !state.inGroup && !teacher()) throw Error('Chat lớp đang khóa.');
            const text = String(data.get('message')).trim(); if (!text) return;
            (state.inGroup ? state.groupMessages : state.classMessages).push({ name: teacher() ? teacherName : 'Bạn', initial: 'H', role: teacher() ? 'Giảng viên' : '', text, time: now(), own: true }); state.chatDraft = ''; state.panel = 'chat'; render();
        } else if (name === 'dm') {
            const text = String(data.get('dm')).trim(); if (!text) return;
            const id = state.activeConversation || 'it003-p12'; state.threads = { ...state.threads, [id]: [...(state.threads?.[id] || []), teacher() ? { name: teacherName, initial: 'H', color: '#10265a', role: 'Giảng viên', time: now(), text, teacher: true } : { name: 'Phan Thu Hà', initial: 'H', color: '#19bfa7', role: 'Sinh viên', time: now(), text, own: true }] }; state.dmDraft = ''; render();
        } else if (name === 'task') {
            const title = String(data.get('task-title')).trim(); if (!title) throw Error('Nhập tên nhiệm vụ.');
            state.tasks.push({ id: Date.now(), title, owner: String(data.get('task-owner')), tag: String(data.get('task-tag')), status: 'todo', time: now() }); state.taskDraft = {}; state.taskFormOpen = false; state.taskFilter = 'all'; render(); toast('Đã thêm nhiệm vụ cho nhóm.');
        } else if (name === 'quiz') {
            if (state.quizAnswered) { if (state.quizIndex >= 2) { go(teacher() ? 'controls' : 'classroom'); toast('Đã hoàn thành quiz demo.') } else { state.quizIndex++; state.quizAnswered = false; state.answer = null; state.quizSeconds = state.quizDuration; render() } return }
            const answer = data.get('answer'); if (answer === null) throw Error('Chọn một đáp án.'); state.answer = Number(answer); state.quizAnswered = true;
            document.getElementById('quiz-feedback').innerHTML = `<div class="notice ${state.answer === state.quizCorrect ? 'success' : 'warning'}">${state.answer === state.quizCorrect ? '✓ Chính xác!' : 'Đáp án đúng: ' + String.fromCharCode(65 + state.quizCorrect)} · Đây là câu hỏi minh họa trong demo.</div>`;
            form.querySelector('[type=submit]').textContent = state.quizIndex >= 2 ? 'Hoàn thành' : 'Câu tiếp theo';
        } else if (name === 'submission') {
            if (teacher()) throw Error('Giảng viên không nộp bài thay nhóm.');
            state.files.forEach((f, i) => f.selected = data.has('file' + i));
            if (!state.files.some(f => f.selected)) throw Error('Chọn ít nhất một tệp để nộp.');
            state.submissionNote = String(data.get('notes')); state.submitting = true; render();
            setTimeout(() => { state.submitting = false; state.submitted = true; state.submittedAt = now(); render(); toast('Đã nộp bài nhóm (Demo). Chưa tải tệp lên máy chủ.') }, 1200);
        }
        save();
    } catch (err) { if (error) error.textContent = err.message; else toast(err.message) }
});

root.addEventListener('input', e => {
    const input = e.target;
    if (input.name === 'recording-position') { seekRecording(Number(input.value)); return }
    if (input.name === 'recording-search') {
        const query = input.value.trim().toLocaleLowerCase('vi-VN');
        const cards = [...root.querySelectorAll('[data-recording-course]')];
        cards.forEach(card => { card.hidden = !card.textContent.toLocaleLowerCase('vi-VN').includes(query) });
        root.querySelector('.recording-empty').hidden = cards.some(card => !card.hidden);
    }
    if (['global-search', 'roster-search', 'member-search', 'conversation-search'].includes(input.name)) {
        const value = input.value.toLocaleLowerCase('vi-VN').trim();
        const candidates = input.name === 'roster-search' ? root.querySelectorAll('[data-search]') : input.name === 'member-search' ? root.querySelectorAll('.member-chip') : input.name === 'conversation-search' ? root.querySelectorAll('.conv') : root.querySelectorAll('.class-card,.group-card,.my-class,.todo-row,tbody tr,.conv');
        candidates.forEach(n => { n.hidden = !(n.dataset.search || n.textContent).toLocaleLowerCase('vi-VN').includes(value) });
    }
    if (input.name === 'message' && route === 'announcements') { state.announcementDraft = input.value; document.getElementById('announcement-preview').textContent = input.value }
    else if (input.name === 'message') state.chatDraft = input.value;
    if (input.name === 'dm') state.dmDraft = input.value;
    if (input.name === 'notes') state.submissionNote = input.value;
    if (input.name === 'task-title') state.taskDraft = { ...state.taskDraft, title: input.value };
    if (input.name === 'teacher-notes') state.teacherNotes = input.value;
    if (input.name === 'group-notes') state.groupNotes = input.value;
    if (input.name === 'draw-color') state.drawColor = input.value;
    if (input.name === 'draw-size') state.drawSize = Number(input.value);
    save();
});

root.addEventListener('change', async e => {
    const input = e.target;
    if (input.name === 'avatar-glasses') state.glasses = input.checked;
    if (input.name === 'avatar-pose') state.avatarPose = input.value;
    if (input.name === 'recording-speed') state.recordingSpeed = Number(input.value);
    if (input.dataset.moveStudent) moveStudent(input.dataset.moveStudent, input.value);
    if (input.dataset.taskStatus) { const task = state.tasks.find(t => t.id === Number(input.dataset.taskStatus)); if (task) task.status = input.value; render() }
    if (input.name === 'task-owner' || input.name === 'task-tag') state.taskDraft = { ...state.taskDraft, [input.name.slice(5)]: input.value };
    if (input.name === 'micro') state.micro = input.checked;
    if (['follow', 'follow-room'].includes(input.name)) { state.follow = input.checked; if (route === 'presenting') render() }
    if (input.name === 'groupCount') { state.groupCount = Number(input.value); const size = root.querySelector('[name=groupSize]'); if (size) size.value = Math.ceil(30 / state.groupCount) }
    if (input.name === 'groupSize') { const count = root.querySelector('[name=groupCount]'); if (count) count.value = Math.ceil(30 / Number(input.value)) }
    if (/^file\d+$/.test(input.name || '')) { const index = Number(input.name.slice(4)); if (state.files[index]) { state.files[index].selected = input.checked; render() } }
    if (input.id === 'group-import' && input.files[0]) {
        const target = document.getElementById('import-status'); target.innerHTML = '<div class="notice">Đang đọc danh sách…</div>';
        try { const result = await readGroupFile(input.files[0]); state.importErrors = result.errors; state.imported = !result.errors.length; if (state.imported) { state.groups = result.groups; state.groupCount = result.groups.length; const count = root.querySelector('[name=groupCount]'); if (count) count.value = state.groupCount } target.innerHTML = result.errors.length ? `<div class="import-errors">${result.errors.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : `<div class="notice success">✓ ${result.assigned} sinh viên · ${result.groups.length} nhóm · ${result.unassigned} chưa xếp. Danh sách chờ duyệt ở bước xem trước.</div>` } catch (err) { state.imported = false; state.importErrors = [err.message]; target.innerHTML = `<div class="import-errors">${esc(err.message)}</div>` }
    }
    if (input.id === 'quiz-doc' && input.files[0]) {
        const file = input.files[0]; state.quizDocError = '';
        if (!/\.(pdf|docx|doc)$/i.test(file.name)) state.quizDocError = file.name + ': chỉ nhận PDF, DOCX hoặc DOC.';
        else if (file.size > 25 * 1024 * 1024) state.quizDocError = file.name + ': vượt quá 25 MB.';
        else state.quizDoc = { name: file.name, size: sizeLabel(file.size), pages: Math.max(1, Math.round(file.size / 200_000)), words: Math.max(120, Math.round(file.size / 1300)) };
        render();
    }
    if (input.id === 'submission-upload') {
        const errors = [];
        for (const file of input.files) { if (file.size > 25 * 1024 * 1024) { errors.push(file.name + ': vượt quá 25 MB.'); continue } if (!/\.(pdf|pptx|zip|cpp|png)$/i.test(file.name)) { errors.push(file.name + ': chỉ nhận PDF, PPTX, ZIP, CPP hoặc PNG.'); continue } state.files.push({ name: file.name, size: sizeLabel(file.size), owner: 'Bạn', time: now(), selected: true }) }
        state.uploadErrors = errors; render();
    }
    save();
});

let dragged = null;
root.addEventListener('dragstart', e => { const chip = e.target.closest('[data-student]'); const task = e.target.closest('[data-task]'); if (chip) dragged = { type: 'student', id: chip.dataset.student }; else if (task) dragged = { type: 'task', id: Number(task.dataset.task) }; if (dragged) e.dataTransfer.setData('text/plain', JSON.stringify(dragged)) });
root.addEventListener('dragover', e => { const target = e.target.closest('.drop-target'); if (target) { e.preventDefault(); target.classList.add('dragover') } });
root.addEventListener('dragleave', e => e.target.closest('.drop-target')?.classList.remove('dragover'));
root.addEventListener('drop', e => { const target = e.target.closest('.drop-target'); if (!target || !dragged) return; e.preventDefault(); target.classList.remove('dragover'); if (dragged.type === 'student' && target.dataset.groupDrop !== undefined) moveStudent(dragged.id, target.dataset.groupDrop); dragged = null });

document.addEventListener('keydown', e => {
    const dialogOpen = document.getElementById('demo-dialog'); if (dialogOpen) return;
    if (e.target.name === 'dm' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form?.requestSubmit(); return }
    if (e.key === 'Escape' && state.boardExpanded) { state.boardExpanded = false; state.camera = boardCamera; render(); return }
    if (e.target.closest('input,textarea,select,[contenteditable=true]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') { const search = root.querySelector('input[name="global-search"],input[name="conversation-search"]'); if (search) { e.preventDefault(); search.focus(); return } }
    if (route === 'presenting' && !state.screenStream && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); action('slide:' + (e.key === 'ArrowLeft' ? 'prev' : 'next')); return }
    if (route === 'student-slides' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); action('student-slide:' + (e.key === 'ArrowLeft' ? 'prev' : 'next')); return }
    if (route === 'recording-player' && e.target.classList.contains('recording-stage')) {
        const command = { ' ': 'recording-toggle', ArrowLeft: 'recording-skip:-10', ArrowRight: 'recording-skip:10', m: 'recording-mute', f: 'recording-fullscreen' }[e.key];
        if (command) { e.preventDefault(); action(command).catch(() => toast('Không mở được chế độ toàn màn hình.')); return }
    }
    if (!root.querySelector('.room') || ['quiz', 'recall', 'ended', 'forbidden', 'disconnected', 'reconnecting', 'webgl-error'].includes(route)) return;
    if (e.key.toLowerCase() === 'h' && !teacher()) { e.preventDefault(); action('raise-hand') }
    if (['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); camera(['2.5d', 'fpp', state.inGroup ? 'group-board' : 'board', 'group'][Number(e.key) - 1]) }
});

window.addEventListener('hashchange', routeChanged);
window.addEventListener('online', () => { if (route === 'disconnected') go('reconnecting') });
window.addEventListener('offline', () => { if (root.querySelector('.room')) go('disconnected') });
tick = setInterval(() => {
    root.querySelectorAll('[data-group-timer]').forEach(n => n.textContent = timer());
    if (route === 'recording-player' && state.recordingPlaying) {
        seekRecording(state.recordingPosition + state.recordingSpeed);
        if (state.recordingPosition >= currentRecording(state.recordingId).duration) { state.recordingPlaying = false; render() }
    }
    if (route === 'recall' && state.recallSeconds !== null) { state.recallSeconds--; if (state.recallSeconds <= 0) { state.recallSeconds = null; state.inGroup = false; state.groupEnd = null; state.camera = '2.5d'; go('controls'); toast('Các nhóm đã quay về lớp chính trong demo.') } else render() }
    if (route === 'quiz' && !state.quizAnswered && state.quizSeconds > 0) { state.quizSeconds--; const counter = root.querySelector('.quiz-timer'); if (counter) counter.textContent = state.quizSeconds; if (state.quizSeconds === 0) { state.quizAnswered = true; document.getElementById('quiz-feedback').innerHTML = '<div class="notice warning">Đã hết thời gian trả lời trong demo.</div>'; root.querySelector('[data-form=quiz] button[type=submit]').textContent = 'Câu tiếp theo' } }
}, 1000);

async function khoiDong() {
    await loadProfile();
    routeChanged();
}

khoiDong();
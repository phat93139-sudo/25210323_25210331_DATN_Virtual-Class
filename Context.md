# PROJ: UIT Virtual Classroom | STACK: FastAPI, SQLAlchemy, SQLite, vanilla JS (ES modules), Three.js(planned), WebRTC(planned), WebSocket(planned) | STATE: BE done for auth/register/avatar/lop/buoi-hoc/profile; FE wired for auth, class CRUD+members, avatar, profile save, change-password, buoi-hoc (list/create/start/end/join/leave + seat picker in prepare); room content (people, chat, slides, attendance) still mock
GOAL: Teacher creates class + sessions; students self-register, join by invite code, join session with seat, attend in 3D room.
GLOSSARY: GV=giao_vien; SV=sinh_vien; lop=class; buoi=session; ma_moi=invite code; tham_gia_buoi=attendance row; roi=leave; graph=graphify-out/GRAPH_REPORT.md (local only, may be absent)
UPDATED=2026-12-30 | CODE_AT=ad437a0 "feat(frontend): add seat selection" (pushed, main = origin/main). NOTE: old "Mini Meeting" content of this file -> `git show 4d35ec8:Context.md`

## DECISIONS
- scope=only GIAO_VIEN+SINH_VIEN; no admin, no academic mgmt (MON_HOC/HOC_KY/LOP_HOC_PHAN/LICH_HOC/DANG_KY/DIEM dropped); tag `ban-day-du-giao-vu`=old checkpoint
- accounts: SV self-register (POST /auth/register, role never from client); GV seeded via setup_db
- ids server-gen prefixes: LOP_ ND_ SV_ BH_ TG_
- SQL `core/virtual_classroom.sql`=source of truth (11 tables, 8 triggers); models mirror it; schemas `extra=forbid`
- helpers: api/dependencies.py = DbSession, CurrentUser, commit_changes, lay_giang_vien, lay_sinh_vien
- realtime (seat/chat/whiteboard) not persisted except THAM_GIA_BUOI, TIN_NHAN(planned)
- login sessions in RAM, 8h; server restart = everyone logged out
- FE: state in app.js (sessionStorage), token in localStorage `virtualClassUser`; API origin=location.origin; role guard in routeChanged
- FE state class: `lopHienTai` = current class (loadLop first item if empty, loadChiTiet, rename/regen)
- FE state session: `pendingSessionId` (SV chose buoi, is in prepare) -> `activeSessionId` (joined); `selectedSeat` (null=free); `sessionParticipants` (from dsThamGia); `classSessions` (class-detail list)
- FE flow: class-detail join-session -> SV: prepare + seat -> enter-room (thamGia) -> loading -> classroom|fpp; GV: thamGia(null) -> controls. leave-room -> roiBuoi; end-session -> ketThuc -> ended
- user codes by hand, AI guides+reviews (read only, no test runs); commits `type(scope): desc` English lowercase (docs/Git_Commands.md); teammate Nekotine owns buoihoc

## TREE
- app/main.py — routers registered; /demo mounts a second app on the demo DB
- api/{auth,sinhvien,giangvien,avatar,lop,buoihoc,dependencies}.py
- schemas/{auth_schema,sinh_vien_schema,giang_vien_schema,lop,avatar,buoihoc}.py
- models/{nguoidung,sinhvien,giangvien,lop,buoihoc,avatar}.py (no phongnhom model)
- core/virtual_classroom.sql, core/{setup_db,database,demo,security,config}.py
- frontend/{login,student,teacher}.html — all load virtual-classroom/app.js
- frontend/virtual-classroom/{app,screens,api,ui,data,student-tools,whiteboard,group-import}.js (data.js = mock data)
- docs/Git_Commands.md, tests/ (empty); graphify-out/ = gitignored, local only since c1e978f

## CONTRACTS
- /auth: POST /login, POST /register(201), POST /logout, PUT /doi-mat-khau {mat_khau_cu,mat_khau_moi}
- /sinh-vien/me GET|PUT{ho_ten?,so_dien_thoai?,dia_chi?,ngay_sinh?}; /giang-vien/me GET|PUT{ho_ten?,email?,so_dien_thoai?,chuyen_mon?}; PUT needs >=1 field
- /avatar/me GET(404 if none)|PUT {mau_nhan_vat,kieu_toc?,mau_toc,deo_kinh}
- /lop: POST /, GET /cua-toi, POST /tham-gia{ma_moi}, GET /{ma}, PUT /{ma}{ten_lop}, DELETE /{ma}(409 if has buoi), GET /{ma}/thanh-vien, DELETE /{ma}/thanh-vien/{mssv}, DELETE /{ma}/roi-lop, POST /{ma}/doi-ma-moi
- Lop={ma_lop,ten_lop,ten_giao_vien,ma_giao_vien,ma_moi,tao_luc}; TV={ma_sinh_vien,ho_ten,tham_gia_luc}
- /buoi-hoc: POST /{ma_lop,bat_dau_ngay}, GET /lop/{ma_lop}, GET /{id}, PATCH /{id}/bat-dau, PATCH /{id}/ket-thuc, POST /{id}/tham-gia(201){so_ghe}, GET /{id}/thanh-vien (only people still inside), PATCH /{id}/doi-ghe{so_ghe}, POST /{id}/roi
- Buoi={ma_buoi,ma_lop,nguoi_mo,trang_thai:CHO|DANG_DIEN_RA|KET_THUC,tao_luc,bat_dau,ket_thuc}; ThamGia={ma_tham_gia,ma_buoi,ma_nguoi_dung,so_ghe,vao_luc,roi_luc}
- FE api.js: login register logout getMyProfile getCurrentUser isLoggedIn lopCuaToi xemLop taoLop thamGiaLop layAvatar luuAvatar dsLop xoaTVien roiLop doiTenLop doiMaMoi xoaLop capNhatHS(role,data) doiMK(cu,moi) taoBuoiHoc(maLop,startNow) dsBuoiHoc batDau ketThuc thamGia(maBuoi,soGhe) dsThamGia doiGhe(maBuoi,soGhe) roiBuoi; missing: GET /buoi-hoc/{id}
- FE actions wired to API: create-class join-class rename-class regen-code delete-class kick-member leave-class save-avatar change-password logout create-session start-session end-session join-session enter-room leave-room; forms login register profile; local only: pick-seat; stub: change-seat

## INVARIANTS
- Auth=Bearer; roles GIAO_VIEN|SINH_VIEN; ma_moi=^[A-Z0-9]{6}$ (FE .toUpperCase())
- GV owns class (teacherClass check); SV must be member (canView)
- fixed routes declared before `/{param}`
- esc() all user text in FE HTML; encodeURIComponent for ids in URL paths
- 1 open buoi (not KET_THUC) per class; seat 1–30, unique among people inside; 1 open attendance per user per buoi (all three enforced by SQL); GV cannot pick seat
- kick/leave class closes user's open THAM_GIA_BUOI (roi_luc set) — beced5d
- api.js: any 401 clears the token and goes to /login -> BE must use 401 only for login/session errors
- env: QLGV_DB_PATH

## OPEN_ISSUES
- BE-2: deleteClass blocks any class with buoi (even KET_THUC) -> teacher can never delete used class | next: decide (allow if all KET_THUC + cascade, or keep)
- BE-3: ThamGiaBuoiResponse lacks ho_ten/vai_tro/ma_sinh_vien -> FE cannot show names @ api/buoihoc.py | next: add (ask Nekotine)
- BE-4: ket_thuc_buoi raw SQL for PHONG_NHOM, no model | next: models/phongnhom.py (+thanhvien_nhom, tinnhan)
- BE-5: PUT /me takes any so_dien_thoai/email string (phone checked only in FE); GV email edit does not update NGUOI_DUNG.email; missing-profile msg "Tài khoản không tồn tại" | next: schema validators, decide email sync
- BE-6: naming inconsistent: camelCase (DsThanhVien, xoaSVien, leaveRoom, changeName, deleteClass, closeAttendance, haveClass, getProfile, updateProfile) vs snake_case; getProfile duplicated in giangvien.py+sinhvien.py | next: rename to snake_case, share helper
- BE-7: tham-gia 404 msg says "đã hết hạn" | next: "Mã mời không đúng."
- BE-8: buoihoc.py slang comments | next: clean (ask Nekotine)
- BE-10: wrong old password returns 401 -> api.js logs the user out @ api/auth.py:change_password | next: use 400
- BE-11: no endpoint for full attendance (GET /{id}/thanh-vien hides people who left) -> attendance screen cannot be real | next: add history endpoint (ask Nekotine)
- BE-12: /demo/frontend calls location.origin without `/demo` -> uses the main DB | next: prefix API path when under /demo, or drop /demo
- BE-13: `setup_db --empty` has no GV and register only makes SV -> nobody can create a class | next: core.add_teacher CLI
- FE-2: still mock: dashboards stats/todos/schedule/hero, monitor/attendance, people panel ("28/30"), chat, recordings, slides, quiz, groups, "Phòng ảo B4.02", "Bài 5 · BST", "IT003.P12" literals; demoTools text still says no backend
- FE-4: lopHienTai defaults to classes[0] — wrong class on dashboards when user has several | next: let user pick
- FE-5: profile says "đồng bộ từ Cổng Đào tạo SSO UIT" + SSO notice — false after scope cut | next: remove
- FE-6: `change-seat` case has no break after its guard -> falls into inspect-student and throws; no button emits it yet @ app.js | next: A1
- FE-7: dashboard "Vào lớp ngay" links to prepare without pendingSessionId -> "Vào lớp học" does nothing (or uses an old pending id); GV "controls" from nav without activeSessionId -> "Kết thúc" does nothing | next: link to class-detail or toast "Chọn buổi học"
- FE-8: enter-room, seat taken (409): selectedSeat keeps the busy seat, now disabled so cannot be unselected | next: selectedSeat=null before reload
- FE-9: enter-room when already inside: newly picked seat is ignored | next: call doiGhe; detection by message text is fragile
- FE-10: "Đổi vai trò"/demo role buttons set state.role against the real account -> wrong nav, profile calls the other role's endpoint (403) | next: take role from getCurrentUser, remove switch
- FE-11: avatar-studio + recordings are studentOnly but GV pages link to them -> bounced to dashboard | next: allow avatar-studio for GV, remove recordings links
- FE-12: SV does not notice when GV ends the buoi; activeSessionId stays; sessionParticipants loaded on room entry but never rendered; no polling | next: B2, B3
- FE-13: profile hair options "Ngắn","Bím" not in hairIds -> saved as null by save-avatar; profile hair/glasses not sent to server | next: remove avatar fields from profile, keep studio only
- FE-14: login label says "MSSV / Email" but BE matches ten_dang_nhap only; login/register prefilled with 23520619 | next: fix label, clear defaults
- FE-15: logout does not call roiBuoi -> attendance stays open; state not reset on 401, next user in same tab inherits lopHienTai/activeSessionId | next: roiBuoi before logout, state=fresh() on login
- FE-16: prepare pill always "Lớp đang diễn ra", even when buoi is CHO
- DOC-1: README says 15 tables, assets/3d/README.md missing (moved to docs/3D-assets-implementation.md); core/test_db.py prints "15 bảng / 44 trigger"
- TEAM-1: commit author alternates "Phat"/"Nguyễn Thành Phát MC005930" (git user.name not set on the work PC) | next: set user.name + user.email
- Q1: SV may join buoi in CHO (FE shows "Vào phòng chờ", BE allows) -> attendance counted before start. Intended?

## CLOSED (2026-12-30)
- BE-1: not a bug, FK guarantees SINH_VIEN exists for a member
- BE-9: doi-mat-khau invalidates all tokens of the user; FE goes to login
- FE-1: profile readonly/fields per role + submit + change-password wired (de66399, 9dc7eb7)
- FE-3: loadChiTiet renders by itself
- QA-1: outdated scripts/verify-frontend.cjs removed; no automated test left until G
- seat picker in prepare + enter-room flow committed (ad437a0); change-seat still a stub (FE-6)

## NEXT_TASKS (do in order)
A. Finish seat flow
- [x] seat picker in prepare, enter-room -> thamGia with seat (ad437a0)
- [ ] A1 change-seat (FE-6): SV button "Đổi ghế" in room; dialog with select of free seats (1–30 minus sessionParticipants); doiGhe(activeSessionId, seat) -> loadSessionParticipants; `break` at end of case
- [ ] A2 enter-room: FE-8, FE-9; delete duplicate `state.sessionEnded = false`
- [ ] A3 FE-7 dead entry points
- [ ] A4 commit `feat(frontend): add seat change`
- [ ] A5 BE-10 -> 400, commit `fix(auth): ...`
B. Real room data
- [ ] B1 BE-3 (names, role in participants) — agree with Nekotine
- [ ] B2 peoplePanel + "28/30" counters from sessionParticipants; own seat shown
- [ ] B3 api.js `xemBuoi`; poll ~5s while in room (participants + trang_thai); render only when data changed; KET_THUC -> clear activeSessionId, go ended
- [ ] B4 BE-11 then attendance screen + CSV from real data
C. Account & role cleanup
- [ ] FE-10, FE-15 (wrong state between accounts) first
- [ ] FE-5, FE-11, FE-13, FE-14, FE-16
- [ ] BE-5 validators; BE-7 message
D. BE cleanup
- [ ] BE-2 decision; BE-6 renames; BE-4 models/phongnhom.py; BE-12 demo
E. Realtime, groups & chat
- [ ] WebSocket /ws/buoi/{id}?token= (replaces B3 polling); TIN_NHAN persistence; group-room endpoints; FE screens
F. 3D
- [ ] Three.js scene replaces room-scene image: main_classroom.glb, avatars from AVATAR, seat = so_ghe (see docs/3D-assets-implementation.md)
G. Quality (tests deferred by user, do later)
- [ ] tests/ (pytest): auth, lop, buoihoc permissions + seat conflicts; delete stale core/test_db.py
- [ ] CLI `python -m core.add_teacher` (BE-13); forgot-password decision; session persistence; login rate-limit
- [ ] DOC-1; docs/Git_Commands.md (section 4 missing, add `perf`)
- [ ] FE-2, FE-4 remaining mock literals

## DO_NOT_TOUCH
- frontend/virtual-classroom/vendor/xlsx
- SQL triggers/CHECKs unless models+schemas+validate_database updated together
- generated: core/diagrams, graphify-out, *.db, *.report.json
- tag ban-day-du-giao-vu
- api/buoihoc.py, models/buoihoc.py = teammate-owned (coordinate before edit)
- no full-file reformat of shared files (screens.js, app.js) without telling teammate; formatting = separate `style` commit

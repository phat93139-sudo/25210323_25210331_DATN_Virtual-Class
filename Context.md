# PROJ: UIT Virtual Classroom | STACK: FastAPI, SQLAlchemy, SQLite, vanilla JS (ES modules), Three.js, WebRTC(planned), WebSocket(planned) | STATE: BE done for auth/register/avatar/lop/buoi-hoc/profile PUT; FE wired for auth, class CRUD+members, lopHienTai; FE NOT wired for buoi-hoc, profile save, change-password
GOAL: Teacher creates class + sessions; students self-register, join by invite code, join session with seat, attend in 3D room.
GLOSSARY: GV=giao_vien; SV=sinh_vien; lop=class; buoi=session; ma_moi=invite code; tham_gia_buoi=attendance row; roi=leave; graph=graphify-out/GRAPH_REPORT.md
HEAD=04b31bb (2026-12-28), tree clean. NOTE: old "Mini Meeting" content of this file -> `git show 4d35ec8:Context.md`

## DECISIONS
- scope=only GIAO_VIEN+SINH_VIEN; no admin, no academic mgmt (MON_HOC/HOC_KY/LOP_HOC_PHAN/LICH_HOC/DANG_KY/DIEM dropped); tag `ban-day-du-giao-vu`=old checkpoint
- accounts: SV self-register (POST /auth/register, role never from client); GV seeded via setup_db
- ids server-gen prefixes: LOP_ ND_ SV_ BH_ TG_
- SQL `core/virtual_classroom.sql`=source of truth; models mirror it; schemas `extra=forbid`
- helpers: api/dependencies.py = DbSession, CurrentUser, commit_changes, lay_giang_vien, lay_sinh_vien
- realtime (seat/chat/whiteboard) not persisted except THAM_GIA_BUOI, TIN_NHAN(planned)
- FE: state in app.js (sessionStorage), token in localStorage `virtualClassUser`; API origin=location.origin; role guard in routeChanged
- FE state: `state.lopHienTai` = current class (set in loadLop first item, loadChiTiet, rename/regen); replaces hardcoded IT003.P12/teacherName
- user codes by hand, AI guides+reviews (read only, no test runs); commits `type(scope): desc` English lowercase (docs/Git_Commands.md); teammate Nekotine owns buoihoc

## TREE
- app/main.py — routers registered
- api/{auth,sinhvien,giangvien,avatar,lop,buoihoc,dependencies}.py
- schemas/{auth_schema,sinh_vien_schema,giang_vien_schema,lop,avatar,buoihoc?}.py
- models/{nguoidung,sinhvien,giangvien,lop,buoihoc,avatar}.py (no phongnhom model)
- core/virtual_classroom.sql, core/setup_db
- frontend/virtual-classroom/{app,screens,api,ui,data,student-tools,whiteboard,group-import}.js
- docs/Git_Commands.md, graphify-out/, tests/ (empty)

## CONTRACTS
- /auth: POST /login, POST /register(201), POST /logout, PUT /doi-mat-khau {mat_khau_cu,mat_khau_moi}
- /sinh-vien/me GET|PUT{ho_ten?,so_dien_thoai?,dia_chi?,ngay_sinh?}; /giang-vien/me GET|PUT{ho_ten?,email?,so_dien_thoai?,chuyen_mon?}; PUT needs >=1 field
- /avatar/me GET(404 if none)|PUT {mau_nhan_vat,kieu_toc?,mau_toc,deo_kinh}
- /lop: POST /, GET /cua-toi, POST /tham-gia{ma_moi}, GET /{ma}, PUT /{ma}{ten_lop}, DELETE /{ma}(409 if has buoi), GET /{ma}/thanh-vien, DELETE /{ma}/thanh-vien/{mssv}, DELETE /{ma}/roi-lop, POST /{ma}/doi-ma-moi
- Lop={ma_lop,ten_lop,ten_giao_vien,ma_giao_vien,ma_moi,tao_luc}; TV={ma_sinh_vien,ho_ten,tham_gia_luc}
- /buoi-hoc: POST /, GET /lop/{ma_lop}, GET /{id}, PATCH /{id}/bat-dau, PATCH /{id}/ket-thuc, POST /{id}/tham-gia(201){so_ghe}, GET /{id}/thanh-vien, PATCH /{id}/doi-ghe, POST /{id}/roi
- FE api.js: login register logout getMyProfile getCurrentUser isLoggedIn lopCuaToi xemLop taoLop thamGiaLop layAvatar luuAvatar dsLop xoaTVien roiLop doiTenLop doiMaMoi xoaLop capNhatHS(role,data) doiMK(cu,moi)
- FE actions app.js: create-class join-class save-avatar rename-class regen-code delete-class kick-member leave-class logout

## INVARIANTS
- Auth=Bearer; roles GIAO_VIEN|SINH_VIEN; ma_moi=^[A-Z0-9]{6}$ (FE .toUpperCase())
- GV owns class (teacherClass check); SV must be member (canView)
- fixed routes declared before `/{param}`
- esc() all user text in FE HTML; encodeURIComponent for ids in URL paths
- 1 open buoi (not KET_THUC) per class; GV cannot pick seat; seat 1–30 ?
- kick/leave closes user's open THAM_GIA_BUOI (roi_luc set) — beced5d
- env: QLGV_DB_PATH

## OPEN_ISSUES
- BE-1: kick/leave `closeAttendance` + `db.get(SinhVien)` may be None -> AttributeError @ api/lop.py:xoaSVien | next: check None -> 404
- BE-2: deleteClass blocks any class with buoi (even KET_THUC) -> teacher can never delete used class | next: decide (allow if all KET_THUC + cascade, or keep)
- BE-3: ThamGiaBuoiResponse lacks ho_ten/vai_tro; no GET /buoi-hoc/lop/{ma}/dang-mo @ api/buoihoc.py | next: add (ask Nekotine)
- BE-4: ket_thuc_buoi raw SQL for PHONG_NHOM, no model | next: models/phongnhom.py (+thanhvien_nhom, tinnhan)
- BE-5: PUT /me: setattr unvalidated so_dien_thoai/email (no format, no uniqueness); GV email vs NGUOI_DUNG.email sync ?; error msg "Tài khoản không tồn tại" for missing profile | next: validators + check SQL CHECK
- BE-6: naming inconsistent: camelCase (DsThanhVien, xoaSVien, leaveRoom, changeName, deleteClass, closeAttendance, haveClass, getProfile, updateProfile) vs snake_case; getProfile duplicated in giangvien.py+sinhvien.py | next: rename to snake_case, share helper
- BE-7: tham-gia 404 msg says "đã hết hạn" | next: "Mã mời không đúng."
- BE-8: buoihoc.py slang comments | next: clean (ask Nekotine)
- BE-9: PUT /auth/doi-mat-khau: invalidate other tokens ? | next: review
- FE-1: profile form (screens.js profile): studentId/email changed from readonly to `required` but PUT SV rejects those fields (extra=forbid) and submit handler not wired; capNhatHS/doiMK unused | next: make MSSV/email readonly again, send only allowed fields, wire submit + change-password dialog
- FE-2: still mock: dashboard stats/todos/schedule, monitor/attendance, chat, recordings, slides, "Phòng ảo B4.02", description "Bài 5 · BST", "IT003.P12" literals, dmThread name
- FE-3: kick-member then `loadChiTiet()` not awaited / no render after; check state after delete/leave
- FE-4: lopHienTai defaults to classes[0] — wrong class when user has several | next: let user pick / use route ma
- FE-5: profile page says "đồng bộ từ Cổng Đào tạo SSO UIT" — false after scope cut
- TEAM-1: commit author alternates "Phat"/"Nguyễn Thành Phát MC005930"; Context.md committed inside a feat commit (4d35ec8) together with graphify-out; format noise in shared files
- Q1: may SV join buoi in state CHO? ? (intended?)

## NEXT_TASKS
A. Profile & account (BE done, FE todo)
- [ ] profile submit handler in app.js -> capNhatHS(state.role, {fields allowed}); update state.displayName/phone; toast
- [ ] fix profile form readonly/fields per role (see FE-1); remove SSO text
- [ ] change-password dialog -> doiMK; logout/relogin on success
- [ ] BE-5 validators
B. FE buoi hoc (BE ready)
- [ ] api.js: taoBuoi buoiCuaLop xemBuoi batDauBuoi ketThucBuoi thamGiaBuoi dsThamGia doiGhe roiBuoi
- [ ] class-detail: buoi list; GV create/start/end; SV join with seat picker
- [ ] state.buoiHienTai; room/prepare use real class+buoi
- [ ] attendance/participants from real data (poll ~5s until WebSocket)
- [ ] BE-3 first (names in participants)
C. BE cleanup
- [ ] BE-1, BE-2, BE-7 fixes
- [ ] snake_case renames (BE-6), shared get_profile helper
- [ ] models/phongnhom.py (BE-4)
D. FE polish
- [ ] FE-3, FE-4, replace remaining mock literals (FE-2)
E. Groups & chat
- [ ] group-room endpoints; WebSocket /ws/buoi/{id}?token=; TIN_NHAN persistence; FE screens
F. Quality
- [ ] tests/ (pytest, empty now); delete stale core/test_db.py; fix scripts/verify-frontend.cjs
- [ ] CLI `python -m core.add_teacher`; forgot-password decision; session persistence; login rate-limit
- [ ] README; fix docs/Git_Commands.md (section 4 missing, add `perf`)

## DO_NOT_TOUCH
- frontend/virtual-classroom/vendor/xlsx
- SQL triggers/CHECKs unless models+schemas+validate_database updated together
- generated: core/diagrams, graphify-out, *.db, *.report.json
- tag ban-day-du-giao-vu
- api/buoihoc.py, models/buoihoc.py = teammate-owned (coordinate before edit)
- no full-file reformat of shared files (screens.js, app.js) without telling teammate; formatting = separate `style` commit

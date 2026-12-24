# Graph Report - 25210323_25210331_DATN_Virtual-Class  (2026-12-21)

## Corpus Check
- 124 files · ~50,455 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .glb 23, .ttf 4, .blend 3)
- WARNING: 33 of 157 files seen (21%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1062 nodes · 3835 edges · 78 communities (44 shown, 34 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 397 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- SheetJS Core Engine
- Virtual Classroom Frontend App
- SheetJS Format Parsers
- SheetJS Workbook Writers
- SheetJS Entry & Utilities
- 3D Asset Manifest Config
- Auth & Session API
- SheetJS Binary Helpers
- FastAPI App & DB Bootstrap
- SheetJS Cell Encoders
- SheetJS Stream Codecs
- SheetJS Formula & Dates
- Class Management API
- Architecture & Project Docs
- Lecturer & Session Schemas
- SheetJS XML Parsers
- Relational Schema Diagram (RDM)
- 28-Trigger Mind Map
- Chen ERD 11-Table Schema
- SheetJS Compression Helpers
- Classroom & Breakout UI Screenshots
- SQLAlchemy ORM Core Models
- Login & Student Dashboard UI
- SheetJS String & Style Utils
- Avatar API & Models
- SheetJS Number Formatters
- Student Profile API & Schemas
- 3D Avatar & Classroom Previews
- Classroom & Group Scene Renders
- SheetJS Date & Locale Utils
- Frontend Playwright Verification
- Password Hashing & Security
- SheetJS Buffer Utilities
- SheetJS Lookup Tables
- Checkmark UI Icons
- Eye Visibility UI Icons
- SheetJS Helper Cluster A
- Arrow Navigation Icons
- Raise Hand UI Icons
- Participants UI Icons
- Quiz Checklist UI Icons
- Search & Zoom UI Icons
- SheetJS Helper Cluster B
- SheetJS Helper Cluster C
- SheetJS Helper Cluster D
- Screen Share Monitor Icons
- Classroom Group UI Icons
- Logout & Leave Room Icons
- Settings Gear UI Icons
- 3D Cube View Icons
- Home Navigation Icons
- Book Course Navigation Icons
- Chat Message Bubble Icons
- SheetJS Pair Helpers A
- SheetJS Pair Helpers B
- SheetJS Pair Helpers C
- SheetJS Pair Helpers D
- More Options Ellipsis Icon
- Pin Action Icon
- Bar Chart Analytics Icon
- Speaker Volume Icon
- Refresh Sync Icon
- Mail Envelope Icon
- Reaction Emoji Icon
- Edit Pencil Icon
- Undo Rotate Icon
- Plus Add Icon
- Enter Room Door Icon
- Progress Ring Gauge Icon
- Send Message Icon
- Security Padlock Icon
- Filter Funnel Icon
- File Document Icon
- Paperclip Attachment Icon
- Microphone Muted Icon
- Calendar Schedule Icon
- Notification Bell Icon
- Be Vietnam Pro Font License

## God Nodes (most connected - your core abstractions)
1. `make_xlsx_lib()` - 540 edges
2. `Ra()` - 123 edges
3. `o()` - 63 edges
4. `A()` - 56 edges
5. `f()` - 46 edges
6. `render()` - 41 edges
7. `bt()` - 41 edges
8. `esc()` - 39 edges
9. `c()` - 39 edges
10. `g()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `login()` --uses--> `GiangVien`  [INFERRED]
  api/auth.py → models/giangvien.py
- `lay_giang_vien()` --uses--> `GiangVien`  [INFERRED]
  api/lop.py → models/giangvien.py
- `lay_sinh_vien()` --uses--> `SinhVien`  [INFERRED]
  api/lop.py → models/sinhvien.py
- `student_response()` --uses--> `NguoiDung`  [INFERRED]
  api/sinhvien.py → models/nguoidung.py
- `student_response()` --uses--> `SinhVien`  [INFERRED]
  api/sinhvien.py → models/sinhvien.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Virtual Classroom SPA Entry Pages** — frontend_login_page, frontend_student_page, frontend_teacher_page, frontend_virtual_classroom_index_page [EXTRACTED 1.00]
- **Three.js 3D Pixel Art Integration Pipeline** — docs_3d_assets_implementation_asset_catalog, docs_3d_assets_implementation_applypixelfiltering, docs_3d_assets_implementation_camera_system, docs_3d_assets_implementation_modular_avatar_rig, docs_3d_assets_implementation_dynamic_surfaces [EXTRACTED 1.00]
- **Sidebar Navigation Active/Inactive Icon Set** — frontend_virtual_classroom_assets_5d0bf_home_inactive_icon, frontend_virtual_classroom_assets_5df2f_home_active_icon, frontend_virtual_classroom_assets_93c65_book_course_inactive_icon, frontend_virtual_classroom_assets_9fdc6_book_course_active_icon, frontend_virtual_classroom_assets_fa57d_settings_gear_inactive_icon, frontend_virtual_classroom_assets_389a9_settings_gear_active_icon [INFERRED 0.85]
- **Live Classroom Control Bar 22px Icon Set** — frontend_virtual_classroom_assets_ce585_mic_muted_icon, frontend_virtual_classroom_assets_463cb_raised_hand_icon, frontend_virtual_classroom_assets_b17c6_raised_hand_active_icon, frontend_virtual_classroom_assets_5474e_smile_reaction_icon, frontend_virtual_classroom_assets_e557b_chat_message_icon, frontend_virtual_classroom_assets_ec4e4_participants_users_icon, frontend_virtual_classroom_assets_dac77_quiz_checklist_icon, frontend_virtual_classroom_assets_2a89c_leave_room_icon [INFERRED 0.85]
- **3D Classroom Viewer Toolbar 18px Icon Set** — frontend_virtual_classroom_assets_c2d2f_zoom_out_icon, frontend_virtual_classroom_assets_cc9e0_zoom_in_icon, frontend_virtual_classroom_assets_6af5b_undo_rotate_icon, frontend_virtual_classroom_assets_d7d34_cube_3d_icon, frontend_virtual_classroom_assets_406c2_eye_visibility_icon, frontend_virtual_classroom_assets_0641f_presentation_chart_icon [INFERRED 0.85]
- **Cluster 1: User & Class Management Tables** — core_diagrams_erd_chen_11_bang_chinh_thuc_nguoi_dung, core_diagrams_erd_chen_11_bang_chinh_thuc_giao_vien, core_diagrams_erd_chen_11_bang_chinh_thuc_sinh_vien, core_diagrams_erd_chen_11_bang_chinh_thuc_lop, core_diagrams_erd_chen_11_bang_chinh_thuc_thanh_vien_lop [EXTRACTED 1.00]
- **Cluster 2: 3D Virtual Classroom Tables** — core_diagrams_erd_chen_11_bang_chinh_thuc_buoi_hoc_truc_tuyen, core_diagrams_erd_chen_11_bang_chinh_thuc_tham_gia_buoi, core_diagrams_erd_chen_11_bang_chinh_thuc_avatar, core_diagrams_erd_chen_11_bang_chinh_thuc_phong_nhom, core_diagrams_erd_chen_11_bang_chinh_thuc_thanh_vien_nhom, core_diagrams_erd_chen_11_bang_chinh_thuc_tin_nhan [EXTRACTED 1.00]
- **Composite FK Session & Breakout Group Messaging** — core_diagrams_erd_chen_11_bang_chinh_thuc_nguoi_dung, core_diagrams_erd_chen_11_bang_chinh_thuc_buoi_hoc_truc_tuyen, core_diagrams_erd_chen_11_bang_chinh_thuc_phong_nhom, core_diagrams_erd_chen_11_bang_chinh_thuc_tin_nhan [EXTRACTED 1.00]
- **User Identity, Role Profiles, and Avatar Subsystem** — core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_nguoi_dung, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_sinh_vien, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_giao_vien, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_avatar [EXTRACTED 1.00]
- **Class Management and Enrollment Subsystem** — core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_lop, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_thanh_vien_lop, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_giao_vien, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_sinh_vien [EXTRACTED 1.00]
- **Live Session, Attendance, Breakout Room, and Chat Subsystem** — core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_buoi_hoc_truc_tuyen, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_tham_gia_buoi, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_phong_nhom, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_thanh_vien_nhom, core_diagrams_rdm_pk_fk_11_bang_chinh_thuc_tin_nhan [EXTRACTED 1.00]
- **Indirect business protection chain: roles -> class -> session -> group room -> messages** — core_diagrams_so_do_tu_duy_28_trigger_nhom2_dong_bo_vai_tro_auto_avatar, core_diagrams_so_do_tu_duy_28_trigger_nhom3_lop_hoc_thanh_vien_lop, core_diagrams_so_do_tu_duy_28_trigger_nhom4_buoi_hoc_ghe_ngoi_3d, core_diagrams_so_do_tu_duy_28_trigger_nhom56_avatar_3d_phong_nhom, core_diagrams_so_do_tu_duy_28_trigger_nhom7_tin_nhan_bao_toan_lich_su [EXTRACTED 1.00]
- **Direct chain: INSERT NGUOI_DUNG -> auto avatar -> avatar role validation** — core_diagrams_so_do_tu_duy_28_trigger_tg_role_triggers, core_diagrams_so_do_tu_duy_28_trigger_tg_vc_auto_avatar_insert, core_diagrams_so_do_tu_duy_28_trigger_tg_vc_avatar [INFERRED 0.85]
- **Live virtual classroom session UI components** — docs_screenshots_virtual_classroom_classroom_isometric_3d_room, docs_screenshots_virtual_classroom_classroom_camera_view_modes, docs_screenshots_virtual_classroom_classroom_chat_panel, docs_screenshots_virtual_classroom_classroom_action_toolbar, docs_screenshots_virtual_classroom_classroom_live_session_status [EXTRACTED 1.00]
- **Group discussion setup flow** — docs_screenshots_virtual_classroom_groups_preview_random_group_assignment, docs_screenshots_virtual_classroom_groups_preview_group_leader, docs_screenshots_virtual_classroom_groups_preview_breakout_room_creation [EXTRACTED 1.00]
- **Student Dashboard Widget Cards** — docs_screenshots_virtual_classroom_student_live_class_card, docs_screenshots_virtual_classroom_student_today_schedule, docs_screenshots_virtual_classroom_student_todo_list, docs_screenshots_virtual_classroom_student_participation_stats, docs_screenshots_virtual_classroom_student_my_classes [EXTRACTED 1.00]
- **3D Virtual Classroom Scene Composition** — frontend_virtual_classroom_assets_79a7a_classroom_isometric, frontend_virtual_classroom_assets_df311_classroom_firstperson, frontend_virtual_classroom_assets_0b7ca_avatar_lineup, frontend_virtual_classroom_assets_17835_logo [INFERRED 0.85]
- **BST lesson across main classroom and group breakout** — frontend_virtual_classroom_assets_board_scene_chalkboard_bst_lesson, frontend_virtual_classroom_assets_group_board_scene_bst_applications_mindmap, frontend_virtual_classroom_assets_group_scene_bst_real_world_screen [INFERRED 0.75]

## Communities (78 total, 34 thin omitted)

### Community 0 - "SheetJS Core Engine"
Cohesion: 0.06
Nodes (164): A(), aA(), ab(), ae(), ag(), ah(), Ai(), ak() (+156 more)

### Community 1 - "Virtual Classroom Frontend App"
Cohesion: 0.05
Nodes (145): ApiRequest(), getCurrentUser(), getMyProfile(), isLoggedIn(), layAvatar(), login(), logout(), lopCuaToi() (+137 more)

### Community 2 - "SheetJS Format Parsers"
Cohesion: 0.07
Nodes (68): as(), av(), bb(), cf(), Ci(), cl(), df(), dl() (+60 more)

### Community 3 - "SheetJS Workbook Writers"
Cohesion: 0.07
Nodes (59): ap(), bc(), bm(), bn(), bp(), Cc(), cm(), cn() (+51 more)

### Community 4 - "SheetJS Entry & Utilities"
Cohesion: 0.05
Nodes (18): make_xlsx_lib(), Ba(), eu(), Fb(), Ga(), Ge(), Ha(), hf() (+10 more)

### Community 5 - "3D Asset Manifest Config"
Cohesion: 0.06
Nodes (35): assetRoot, assets, cloneRequirement, hairSockets, preserveMaterials, socketUserDataTag, studentUniformLocked, tintableHairMaterial (+27 more)

### Community 6 - "Auth & Session API"
Cohesion: 0.13
Nodes (18): change_password(), login(), logout(), register(), BearerCredentials, commit_changes(), create_session(), current_user() (+10 more)

### Community 7 - "SheetJS Binary Helpers"
Cohesion: 0.28
Nodes (32): aw(), B(), bw(), cw(), dw(), ew(), fw(), gw() (+24 more)

### Community 8 - "FastAPI App & DB Bootstrap"
Cohesion: 0.12
Nodes (10): home(), lifespan(), get_db(), validate_database(), get_demo_db(), initialize_demo(), check_database(), initialize() (+2 more)

### Community 9 - "SheetJS Cell Encoders"
Cohesion: 0.11
Nodes (27): Bd(), bs(), Gd(), hl(), hs(), Ia(), Id(), If() (+19 more)

### Community 10 - "SheetJS Stream Codecs"
Cohesion: 0.13
Nodes (27): bt(), ch(), dv(), ep(), fh(), fi(), hh(), ig() (+19 more)

### Community 11 - "SheetJS Formula & Dates"
Cohesion: 0.12
Nodes (24): At(), bh(), co(), ct(), im(), jg(), jm(), kh() (+16 more)

### Community 12 - "Class Management API"
Cohesion: 0.23
Nodes (15): CurrentUser, DbSession, lay_giang_vien(), lay_sinh_vien(), lop_cua_toi(), sinh_ma_moi(), tao_lop(), tham_gia_lop() (+7 more)

### Community 13 - "Architecture & Project Docs"
Cohesion: 0.10
Nodes (17): Mini Meeting Prototype, Upstream and Mini Meeting Open Issues, Upstream API and Schema Contracts, applyPixelFiltering, 3D Pixel Art Asset Catalog (v2.0.0), Dynamic CanvasTexture Surfaces and Room Accents, Git Command Reference, Login Entry Page (login.html) (+9 more)

### Community 14 - "Lecturer & Session Schemas"
Cohesion: 0.14
Nodes (10): my_profile(), GiangVien, BuoiHocCreate, BuoiHocResponse, DoiGheInput, ThamGiaBuoiInput, ThamGiaBuoiResponse, GiangVienCreate (+2 more)

### Community 15 - "SheetJS XML Parsers"
Cohesion: 0.13
Nodes (20): Dg(), ev(), fv(), Gv(), Hv(), iv(), Jd(), Je() (+12 more)

### Community 16 - "Relational Schema Diagram (RDM)"
Cohesion: 0.26
Nodes (12): AVATAR (3D Avatar Configuration Table), BUOI_HOC_TRUC_TUYEN (Live Online Sessions Table), GIAO_VIEN (Teachers Table), LOP (Classes Table), NGUOI_DUNG (Users Table), PHONG_NHOM (Breakout Group Rooms Table), RDM 11 Tables Official Schema (11 Tables, 70 Columns, 18 FKs, 28 Triggers, 5 Partial Unique Indexes), SINH_VIEN (Students Table) (+4 more)

### Community 17 - "28-Trigger Mind Map"
Cohesion: 0.18
Nodes (15): Mind Map: 28 Triggers for 11-Table System (8 original + 20 proposed), Group 1 - Primary Key Immutability (4 TG), Group 2 - Role Sync & Auto Avatar (6 TG), Group 3 - Class & Class Members (5 TG), Group 4 - Sessions & 3D Seating (4 TG), Groups 5 & 6 - 3D Avatar & Group Rooms (6 TG), Group 7 - Messages & History Preservation (3 TG), TG_LOP_INSERT/UPDATE & TG_TV_LOP (#11-#15) (+7 more)

### Community 18 - "Chen ERD 11-Table Schema"
Cohesion: 0.34
Nodes (14): AVATAR, BUOI_HOC_TRUC_TUYEN, Cụm 1 — Người Dùng & Lớp Học (5 bảng), Cụm 2 — Lớp Học Ảo 3D (6 bảng), ERD Chen 11 Bảng Chính Thức (core/virtual_classroom.sql · 28 Trigger), GIAO_VIEN, LOP, NGUOI_DUNG (+6 more)

### Community 19 - "SheetJS Compression Helpers"
Cohesion: 0.19
Nodes (14): Do(), Eo(), Fo(), ik(), io(), Lo(), mo(), No() (+6 more)

### Community 20 - "Classroom & Breakout UI Screenshots"
Cohesion: 0.19
Nodes (13): Classroom Action Toolbar (Mic, Raise Hand, Reactions, Quiz, Chat, People, Leave), Camera View Modes (2.5D, First Person, Board Focus, Group View, Follow Lecturer), Class Chat / Participants / Materials Side Panel, Isometric 2.5D Classroom Scene with Avatars, IT003.P12 Data Structures and Algorithms (Lesson 5: BST), Live Session Status (timer, 28/30 attendance, connection quality), Raise Hand Feature, Virtual Classroom 2.5D Screen (Student View) (+5 more)

### Community 21 - "SQLAlchemy ORM Core Models"
Cohesion: 0.26
Nodes (3): configure_connection(), BuoiHocTrucTuyen, ThamGiaBuoi

### Community 22 - "Login & Student Dashboard UI"
Cohesion: 0.21
Nodes (12): 3D Classroom with 2.5D, First-Person and Group Discussion Rooms, MSSV/Email + Password Login Form, Isometric 3D Classroom Preview (IT003.P12 live, 28 students), Login Screen (UIT Virtual Classroom), Microsoft SSO Login (@gm.uit.edu.vn), Live Class Card (IT003.P12 Data Structures & Algorithms, Virtual Room B4.02), My Classes List (IT003.P12, IT008.P21, MA006.P15), Participation Stats (86% speaking, 9/10 quizzes, weekly chart) (+4 more)

### Community 23 - "SheetJS String & Style Utils"
Cohesion: 0.27
Nodes (12): bg(), fc(), hn(), ic(), kv(), mp(), nc(), oc() (+4 more)

### Community 24 - "Avatar API & Models"
Cohesion: 0.29
Nodes (5): get_my_avatar(), save_my_avatar(), Avatar, AvatarInput, AvatarResponse

### Community 25 - "SheetJS Number Formatters"
Cohesion: 0.27
Nodes (11): bu(), cu(), du(), gu(), hu(), ku(), lu(), pu() (+3 more)

### Community 26 - "Student Profile API & Schemas"
Cohesion: 0.31
Nodes (5): my_profile(), student_response(), SinhVienBase, SinhVienCreate, SinhVienResponse

### Community 27 - "3D Avatar & Classroom Previews"
Cohesion: 0.29
Nodes (10): 3D Character Avatar Lineup (Teacher + Students), Student Uniform Avatars, Teacher Avatar, Virtual Classroom / University Logo (blue orbit emblem), Isometric 3D Classroom Scene, Student Raise-Hand Interaction, Binary Search Tree Lesson (Cây nhị phân tìm kiếm), Virtual Chalkboard (+2 more)

### Community 28 - "Classroom & Group Scene Renders"
Cohesion: 0.24
Nodes (10): Board Scene (3D classroom chalkboard render), Chalkboard BST Lesson (Cây nhị phân tìm kiếm, O(h), LNR traversal), Teacher Avatar pointing at board, Wall Slide Screen (BST presentation slide), Group Board Scene (Nhóm 1 whiteboard render), BST Applications Mind Map (dictionary, DB index B-Tree, autocomplete, priority scheduling, demo), Group Task Checklist (member assignments), Group Scene (Nhóm 1 breakout room isometric render) (+2 more)

### Community 29 - "SheetJS Date & Locale Utils"
Cohesion: 0.25
Nodes (8): Al(), am(), Ho(), il(), ks(), ns(), To(), Uo()

### Community 30 - "Frontend Playwright Verification"
Cohesion: 0.25
Nodes (4): artifactDir, assert, {chromium}, fs

### Community 32 - "SheetJS Buffer Utilities"
Cohesion: 0.38
Nodes (7): Dd(), La(), Ld(), Md(), Nd(), Pa(), Pd()

### Community 33 - "SheetJS Lookup Tables"
Cohesion: 0.40
Nodes (5): Cs(), fl(), gs(), ll(), uf()

### Community 34 - "Checkmark UI Icons"
Cohesion: 0.50
Nodes (4): Checkmark Icon (14px white), Checkmark Icon (18px #16378F), Checkmark Bold Icon (15px white), Checkmark Icon (18px #BFD3FF)

### Community 35 - "Eye Visibility UI Icons"
Cohesion: 0.50
Nodes (4): Eye Visibility Icon (18px white), Eye Visibility Icon (18px #C9D4EA), Eye Visibility Icon (14px white), Eye Visibility Icon (18px #E9EEF8)

### Community 36 - "SheetJS Helper Cluster A"
Cohesion: 0.50
Nodes (4): bl(), kl(), nf(), Qs()

### Community 37 - "Arrow Navigation Icons"
Cohesion: 0.67
Nodes (3): Arrow Right Icon (18px #141C2E), Arrow Left Back Icon (18px #2F6BFF), Arrow Right Icon (18px white)

### Community 38 - "Raise Hand UI Icons"
Cohesion: 0.67
Nodes (3): Raised Hand Icon (14px #2A1A00), Raised Hand Icon (22px #E9EEF8), Raised Hand Active Icon (22px #2A1A00)

### Community 39 - "Participants UI Icons"
Cohesion: 0.67
Nodes (3): Participants Users Icon (18px #56627A), Participants Users Icon (18px #93A1BC), Participants Users Icon (22px #E9EEF8)

### Community 40 - "Quiz Checklist UI Icons"
Cohesion: 0.67
Nodes (3): Quiz Checklist Document Icon (18px #56627A), Quiz Checklist Document Icon (18px #9DBBFF), Quiz Checklist Document Icon (22px #E9EEF8)

### Community 41 - "Search & Zoom UI Icons"
Cohesion: 0.67
Nodes (3): Search Magnifying Glass Icon (18px #56627A), Zoom Out Magnifying Glass Icon (18px #C9D4EA), Zoom In Magnifying Glass Icon (18px #C9D4EA)

### Community 42 - "SheetJS Helper Cluster B"
Cohesion: 0.67
Nodes (3): bf(), js(), wf()

### Community 43 - "SheetJS Helper Cluster C"
Cohesion: 0.67
Nodes (3): bo(), et(), fg()

### Community 44 - "SheetJS Helper Cluster D"
Cohesion: 0.67
Nodes (3): fu(), Nu(), Ru()

## Knowledge Gaps
- **75 isolated node(s):** `Upstream API and Schema Contracts`, `Upstream and Mini Meeting Open Issues`, `applyPixelFiltering`, `Student Portal Entry Page (student.html)`, `Teacher Portal Entry Page (teacher.html)` (+70 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 184 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `make_xlsx_lib()` connect `SheetJS Entry & Utilities` to `SheetJS Core Engine`, `SheetJS Format Parsers`, `SheetJS Workbook Writers`, `SheetJS Binary Helpers`, `SheetJS Cell Encoders`, `SheetJS Stream Codecs`, `SheetJS Formula & Dates`, `SheetJS XML Parsers`, `SheetJS Compression Helpers`, `SheetJS String & Style Utils`, `SheetJS Number Formatters`, `SheetJS Date & Locale Utils`, `SheetJS Buffer Utilities`, `SheetJS Lookup Tables`, `SheetJS Helper Cluster A`, `SheetJS Helper Cluster B`, `SheetJS Helper Cluster C`, `SheetJS Helper Cluster D`, `SheetJS Pair Helpers A`, `SheetJS Pair Helpers B`, `SheetJS Pair Helpers C`, `SheetJS Pair Helpers D`?**
  _High betweenness centrality (0.253) - this node is a cross-community bridge._
- **Are the 170 inferred relationships involving `make_xlsx_lib()` (e.g. with `aA()` and `Ad()`) actually correct?**
  _`make_xlsx_lib()` has 170 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Upstream API and Schema Contracts`, `Upstream and Mini Meeting Open Issues`, `applyPixelFiltering` to the rest of the system?**
  _75 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SheetJS Core Engine` be split into smaller, more focused modules?**
  _Cohesion score 0.058057758491695345 - nodes in this community are weakly interconnected._
- **Why does `Ra()` connect `SheetJS Format Parsers` to `SheetJS Core Engine`, `SheetJS Workbook Writers`, `SheetJS Entry & Utilities`, `SheetJS Cell Encoders`, `SheetJS Stream Codecs`, `SheetJS Formula & Dates`, `SheetJS XML Parsers`, `SheetJS String & Style Utils`, `SheetJS Date & Locale Utils`, `SheetJS Lookup Tables`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Are the 27 inferred relationships involving `o()` (e.g. with `make_xlsx_lib()` and `A()`) actually correct?**
  _`o()` has 27 INFERRED edges - model-reasoned connections that need verification._
- **Should `Virtual Classroom Frontend App` be split into smaller, more focused modules?**
  _Cohesion score 0.05070306038047973 - nodes in this community are weakly interconnected._
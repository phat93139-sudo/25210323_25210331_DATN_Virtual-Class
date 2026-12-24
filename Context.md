# PROJ: Mini Meeting | STACK: Python, FastAPI, Uvicorn, vanilla JS, Three.js, Canvas 2D, WebRTC, WebSocket | STATE: Bootstrap supplied; local run ?; upstream reviewed at bdcc5a7
GOAL: Participants join a 3D meeting by link, talk over WebRTC, and draw on a shared whiteboard visible in the room.
GLOSSARY: upstream=Virtual-Class repo; GLB=3D model; signaling=WebRTC setup messages; CanvasTexture=canvas mapped onto 3D mesh

## DECISIONS
- upstream=phat93139-sudo/25210323_25210331_DATN_Virtual-Class@bdcc5a7
- workflow=user codes step by step in Visual Studio 2022, Windows PowerShell, .venv
- architecture=mirror upstream app/, api/, core/, frontend/; models/, schemas/ as needed
- naming=mirror upstream by module; tao_phong/taoPhong follow tao_lop/taoLop; fields ma_phong, ten_phong
- scope=3D room/avatars, shared whiteboard, WebRTC mic/camera/screen share
- entry=display name + room link; skip accounts, roles, and education workflows
- persistence=RAM first; SQLite + SQLAlchemy if needed; ≤3 tables
- board=Canvas 2D editor + WebSocket sync + Three.js CanvasTexture
- order=2D call → shared board → GLB room integration

## TREE
- app/main.py — FastAPI, router registration, static mount, redirect
- api/health.py — bootstrap router
- core/config.py — BASE_DIR
- requirements.txt — FastAPI, Uvicorn
- frontend/index.html — bootstrap page
- frontend/app.js — bootstrap fetch
- api/lop.py [upstream] — class routes
- models/lop.py [upstream] — class and membership ORM
- core/virtual_classroom.sql [upstream] — live schema
- frontend/virtual-classroom/api.js [upstream] — HTTP wrapper and class calls
- frontend/virtual-classroom/app.js [upstream] — UI state, routing, local media preview
- frontend/virtual-classroom/screens.js [upstream] — room and board UI
- frontend/virtual-classroom/whiteboard.js [upstream] — Canvas tools, history, PNG
- assets/3d/breakout-room/breakout_room.glb [upstream] — BR_Whiteboard_Content

## CONTRACTS
- Mini GET /health -> {status:str}; GET / -> redirect /frontend/index.html
- Mini room API, WebSocket path/payload, DB schema -> ?
- Upstream POST /lop/ {ten_lop:str} -> Lop; POST /lop/tham-gia {ma_moi:str} -> Lop; GET /lop/cua-toi -> Lop[]
- Upstream Lop={ma_lop,ten_lop,ma_giao_vien,ma_moi,tao_luc}; THANH_VIEN_LOP PK=(ma_lop,ma_sinh_vien)
- Upstream GET/PUT /avatar/me -> AvatarResponse; registration, login, profiles, class list, avatar save/read, logout verified

## INVARIANTS
- Mini frontend/API=same origin; Uvicorn target=app.main:app
- Mini signaling, board state, and participants scoped to room
- Upstream auth=Bearer; roles=GIAO_VIEN,SINH_VIEN; invite code=6 uppercase alphanumeric
- Env keys: upstream=QLGV_DB_PATH; mini=?

## OPEN_ISSUES
- M1: local bootstrap run ? @ app/main.py | next: verify /health, /docs and browser fetch
- U1: create/join class returns 409; ORM writes NULL timestamps @ models/lop.py | next: align server defaults for tao_luc and tham_gia_luc if upstream fixes are requested
- U2: SQL has 11 tables/8 triggers; README and test output say 15/44; diagrams propose 11/28 @ core/virtual_classroom.sql | next: use SQL and runtime validation
- U3: static room images, tab-local board, screen preview only; WebRTC/signaling and session routes absent @ frontend/virtual-classroom/ | next: implement live flows in mini

## NEXT_TASKS
- [ ] Verify bootstrap on Windows via Uvicorn.
- [ ] Implement tao_phong/taoPhong, link-based join, and room-scoped WebSocket.
- [ ] Connect two browsers with WebRTC mic, camera, and screen share.
- [ ] Synchronize Canvas strokes and initialize late joiners.
- [ ] Load GLB room/avatars and map Canvas onto the board mesh.
- [ ] Verify two-browser call, screen share, and cross-client drawing on the 3D board.

## DO_NOT_TOUCH
- Upstream source during mini work; frozen mini files=?
import {
  frames,
  students,
  slides,
  insertCode,
  conversations,
  classThread,
  sharedFiles,
  quickTemplates,
  avatarPresets,
} from "./data.js";
import {
  asset, esc, icon, button as b, link, pill, avatar, toggle, field, brand, card, kbd, logoMark,
} from "./ui.js";
const description = "Bài 5 · Cây nhị phân tìm kiếm (BST)";
const classTitle = (ctx) => esc(ctx.state.lopHienTai?.ten_lop) || "";
const teacherName = (ctx) => esc(ctx.state.lopHienTai?.ten_giao_vien) || "";
const my = () => students.find((s) => s.id === "23520619");
const studentById = (id) => students.find((s) => s.id === id);
const schedule = () =>
  [
    "07:30|IT003.P12|Cấu trúc dữ liệu & GT",
    "13:00|IT008.P21|Lập trình trực quan",
    "15:00|SS004.P13|Kỹ năng nghề nghiệp",
  ]
    .map((s, i) => {
      const [t, c, n] = s.split("|");
      return `<div class="schedule-row"><time>${t}</time>
          <div class="grow">
            <strong>${c}</strong>${n}
          </div>
          ${i === 0 ? pill("Live", "live") : ""}
        </div>`;
    })
    .join("");
const avatarStack = (ids = [0, 1, 2, 3, 4]) =>
  `<div class="avatar-stack">${ids.map((i) => avatar(students[i], "small")).join("")}</div>`;
const bars = () =>
  `
    <div class="bars">
      ${[42, 58, 72, 83, 77, 93, 100, 95]
        .map(
          (v, i) => `
            <div class="bar-col">
              <i
              style="height:${v}%"></i><small>${["7:30", "7:40", "7:50", "8:00", "8:10", "8:20", "8:30", "8:40"][i]}</small>
            </div>`,
        )
        .join("")}</div>`;
const iconButton = (label, action, glyph, kind = "", attrs = "") =>
  b(
    "",
    action,
    "icon-only " + kind,
    glyph,
    `aria-label="${esc(label)}" title="${esc(label)}" ${attrs}`,
  );

export function demoTools(ctx) {
  return `<details class="demo-tools">
      <summary>DEMO · ${ctx.teacher ? "Giảng viên" : "Sinh viên"}</summary>
      <div class="demo-menu"><strong>UIT Virtual Classroom · Demo giao diện</strong>
        <p>
          Dữ liệu và tương tác được mô phỏng trên trình duyệt. Chưa kết nối backend, lớp học hay
          thoại trực tiếp. Danh mục theo ${frames.length} màn hình Figma.
        </p>
        <div class="demo-role">
          ${b("Sinh viên", "role:student", "small")}${b("Giảng viên", "role:teacher", "small")}
        </div>
        ${["A", "B", "C", "D", "E", "F", "G"]
          .map(
            (g) =>
              `
                <h3>
                  ${{ A: "A · Xác thực", B: "B · Sinh viên", C: "C · Lớp học chính", D: "D · Giảng viên", E: "E · Phòng thảo luận", F: "F · Cộng tác", G: "G · Trạng thái hệ thống" }[g]}
                </h3>
                ${frames
                  .filter((f) => f.group === g)
                  .map(
                    (f) =>
                      `<a href="#/${f.route}" data-demo-route="${f.route}" ${
                        ctx.route === f.route ? 'aria-current="page"' : ""
                      }>${f.title}<small>${f.id}</small></a>`,
                  )
                  .join("")}`,
          )
          .join(
            "",
          )}<hr>${b("Đặt lại kịch bản", "reset-demo", "small wide")}</div>
    </details>`;
}

const studentNav = [
  [
    null,
    [
      ["student", "home", "Tổng quan"],
      ["my-classes", "classes", "Lớp học của tôi"],
      ["schedule", "calendar", "Lịch học"],
      ["student-quiz", "quiz", "Bài tập & Quiz"],
      ["messages", "chat", "Tin nhắn", "", "3"],
      ["recordings", "video", "Bản ghi buổi học"],
      ["profile", "profile", "Hồ sơ & Avatar"],
    ],
  ],
];
const teacherNav = [
    [
        "Chung", [
            ["teacher", "home", "Tổng quan"],
            ["profile", "profile", "Hồ sơ & Tài khoản"],
        ],
    ],
    [
    "Giảng dạy",
    [
      ["controls", "monitor", "Lớp học đang diễn ra", "", "LIVE"],
      ["classes", "grid", "Quản lý lớp học"],
      ["attendance", "attendance", "Điểm danh"],
      ["quiz-editor", "quiz", "Ngân hàng Quiz"],
      ["groups-setup", "discussion", "Thảo luận nhóm"],
      ["announcements", "announcement", "Thông báo lớp"],
      ["monitor", "chart", "Theo dõi lớp học"],
      ["materials", "file", "Tài liệu giảng dạy"],
    ],
  ],
  ["Học thuật", [["grading", "task", "Chấm bài nộp", "", "5"]]],
  ["Giao tiếp", [["teacher-messages", "chat", "Tin nhắn", "", "2"]]],
];
export function shell(ctx, title, body, sub = "", actions = "") {
  const t = ctx.teacher,
    route = ctx.route,
    collapsed = ctx.state.navCollapsed;
  const active = (r) =>
    route === r ||
    (r === "recordings" && route.startsWith("recording-")) ||
    (r === "groups-setup" && route.startsWith("groups-")) ||
    (r === "controls" && route === "teacher-board");
  const badge = (v) =>
    v
      ? v === "LIVE"
        ? pill("LIVE", "live solid")
        : `<span class="count ${t ? "green" : "blue"}">${v}</span>`
      : "";
  const nav = (t ? teacherNav : studentNav)
    .map(
      ([section, items]) =>
        `${
          section
            ? `
              <p class="nav-section">
                ${section}
              </p>`
            : ""
        }${items
          .map(
            ([r, i, label, note, count]) =>
              `<a class="nav-item ${
                active(r) ? "active" : ""
              }" href="#/${r}" title="${esc(label)}" ${
                active(r) ? 'aria-current="page"' : ""
              }>${icon(i)}<span class="nav-label">${label}${
                note ? `<small>${note}</small>` : ""
              }</span>${badge(count)}</a>`,
          )
          .join("")}`,
    )
    .join("");
  const person = {
    initial: (ctx.state.displayName || "?")[0],
    color: "#10265a",
  };
  return `<div class="shell ${t ? "teacher" : "student"} ${collapsed ? "collapsed" : ""}">
      <aside class="sidebar" aria-label="Điều hướng chính">
        ${brand(t ? "Không gian giảng viên" : "Không gian sinh viên")}
        <nav class="nav-list">
          ${nav}
        </nav>
        <div class="spacer">
        </div>
        <div class="sidebar-footer">
          ${b(
            '<span class="nav-label">' +
              (collapsed ? "Mở rộng" : "Thu gọn") +
              "</span>",
            "toggle-nav",
            "nav-item ghost",
            "collapse",
            `aria-expanded="${!collapsed}"`,
          )}<a
          class="nav-item" href="#/roles" title="Đổi vai trò">${icon(
            "swap",
          )}<span class="nav-label">Đổi vai
              trò</span></a><a class="nav-item" href="#/login" data-action="logout"
          title="Đăng xuất">${icon("logout")}<span class="nav-label">Đăng xuất</span></a>
          <div class="identity">
            ${avatar(person)}
            <div class="nav-label">
              <strong>${esc(ctx.state.displayName)}</strong><small>${t ? "Giảng viên" : "MSSV"} ${esc(
                ctx.state.userCode || "",
              )}</small>
            </div>
          </div>
        </div>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <div class="grow">
            <h1>
              ${title}
            </h1>
            ${
              sub
                ? `
                  <p class="subtitle">
                    ${sub}
                  </p>`
                : ""
            }
          </div>
          <label class="search">
            ${icon("search")}<input name="global-search"
            placeholder="Tìm lớp, bài tập, tài liệu, bản ghi…"
            aria-label="Tìm kiếm trong trang (phím /)">${kbd("/")}
          </label>
          ${
            actions
              ? `
                <div class="topbar-actions">
                  ${actions}
                </div>`
              : ""
          }<button class="btn ghost bell" data-action="notifications"
          aria-label="Thông báo · 3 mới">${icon("bell")}<span class="bell-dot">3</span></button>
        </header>
        <main class="content" id="main-content">${body}</main>
      </div>
    </div>`;
}

export function authentication(ctx) {
  const r = ctx.route;
  let content = "";
  if (r === "login")
    content = `<h1>Đăng nhập
      </h1>
      <p class="intro">Dùng tài khoản UIT để vào lớp học ảo.
      </p>
      ${b("Tiếp tục với Microsoft (@gm.uit.edu.vn)", "sso", "wide", "mail")}
      <div class="divider">
        hoặc
      </div>
      <form data-form="login" novalidate>
        ${field(
          "MSSV / Email",
          "username",
          ctx.state.email || "23520619@gm.uit.edu.vn",
          "text",
          'autocomplete="username" required',
        )}
        ${field(
          "Mật khẩu",
          "password",
          "",
          "password",
          'autocomplete="current-password" required minlength="8"',
        )}
        <div class="row between wrap remember-row">
          <label>
            <input type="checkbox" name="remember" checked>Ghi nhớ đăng nhập
          </label>
          <a href="#/forgot">Quên mật khẩu?</a>
        </div>
        <p class="form-error" role="alert">
        </p><button class="btn primary wide" type="submit">Đăng nhập ${icon("arrow")}</button>
      </form>
      <div class="auth-footer">Chưa có tài khoản? <a href="#/register">Đăng ký</a>
      </div>`;
  else if (r === "register")
    content = `<a href="#/login" class="back-link">${icon("back")}Quay lại</a>
      <h1>Tạo tài khoản
      </h1>
      <p class="intro">Tài khoản được xác minh qua email trường.
      </p>
      <form data-form="register">
        <div class="grid2">
          ${field("Họ", "lastName", "Phan", "text", "required")}
          ${field("Tên", "firstName", "Thu Hà", "text", "required")}
        </div>
        ${field(
          "MSSV",
          "studentId",
          "23520619",
          "text",
          'required pattern="[0-9]{8}" inputmode="numeric"',
        )}<small
        class="faint">8 chữ số trên thẻ sinh viên</small>${field(
          "Email trường",
          "email",
          "23520619@gm.uit.edu.vn",
          "email",
          "required",
        )}
        ${field(
          "Mật khẩu",
          "password",
          "",
          "password",
          'required minlength="8" autocomplete="new-password"',
        )}<small
        class="faint">Tối thiểu 8 ký tự, gồm chữ và số</small>
        <label class="row">
          <input type="checkbox" name="agree" required checked>Tôi đồng ý với quy định sử dụng lớp
          học ảo
        </label>
        <p class="form-error" role="alert">
        </p><button class="btn primary wide" type="submit">Tạo tài khoản</button>
      </form>`;
  else if (r === "forgot")
    content = `<a href="#/login" class="back-link">${icon("back")}Quay lại đăng nhập</a>
      <div class="state-icon light" style="margin:0 0 24px">${icon("lock")}</div>
      <h1>Đặt lại mật khẩu
      </h1>
      <p class="intro">Nhập email trường, chúng tôi sẽ gửi liên kết đặt lại (hết hạn sau 15 phút).
      </p>
      <form data-form="forgot">
        ${field(
          "Email trường",
          "email",
          ctx.state.email || "23520619@gm.uit.edu.vn",
          "email",
          "required",
        )}<button
        type="submit" class="btn primary wide">Gửi liên kết</button>
        <p class="form-error" role="alert">
        </p>
        <div id="reset-notice">
        </div>
      </form>`;
  else
    content = `<h1>Bạn vào lớp với vai trò nào?
      </h1>
      <p class="intro">
        Quyền được kiểm tra ở máy chủ theo danh sách lớp, không chỉ ẩn nút trên giao diện.
      </p>
      <div class="role-list">${[
        [
          "student",
          "SV",
          "Sinh viên",
          "Tham gia lớp, tương tác, học nhóm",
          "#18bfa7",
        ],
        [
          "teacher",
          "GV",
          "Giảng viên",
          "Giảng dạy, quản lý lớp, chia nhóm",
          "#2f6bff",
        ],
      ]
        .map(
          ([key, initial, title, copy, color]) =>
            `<button class="role-card" data-action="role:${key}">${avatar(
              { initial, color },
              "role-avatar",
            )}<span
                class="grow"><strong>${title}</strong><small>${copy}</small></span>${icon(
                  "chevron",
                )}</button>`,
        )
        .join("")}</div>
      <p class="notice" style="margin-top:16px">Demo: chọn vai trò để xem thử giao diện.
      </p>`;
  return `<main class="auth">
      <section class="auth-hero">
        ${brand("Trường ĐH Công nghệ Thông tin · ĐHQG-HCM")}
        <div class="auth-scene">
          <img src="${asset("79a7a.png")}" alt="Phối cảnh lớp học ảo UIT">
          <div class="auth-live">
            ${pill("Đang diễn ra", "live")}<span>IT003.P12 · 28 sinh viên trong lớp</span>
          </div>
        </div>
        <div class="auth-copy">
          <h2>Learn together.<br>Interact naturally.<br>Collaborate virtually.
          </h2>
          <p>Lớp học 3D với góc nhìn 2.5D, góc nhìn thứ nhất và phòng thảo luận nhóm.
          </p>
        </div>
      </section>
      <section class="auth-form">
        <div class="auth-panel">${content}</div>
      </section>
    </main>`;
}

export function studentDashboard(ctx) {
  const hero = card(
    "",
    `<div>
        <div>${pill("Đang diễn ra · bắt đầu 07:30", "live")}</div>
        <h2>${classTitle(ctx)}</h2>
        <p>${description} · ${teacherName(ctx)} · Phòng ảo B4.02
        </p>
        <div class="row wrap">
          ${link("Vào lớp ngay", `${ctx.state.lopHienTai?.ma_lop ? `class-detail?ma=${encodeURIComponent(ctx.state.lopHienTai.ma_lop)}` : 'my-classes'}`, "primary", "enter")}${b(
            "Slide bài 5",
            "preview-slide",
            "",
            "document",
          )}${link("Bản ghi", "recordings", "", "video")}
        </div>
        <div class="row student-count">${avatarStack()}<span>28 bạn đã vào lớp</span>
        </div>
      </div><img class="scene-thumb" src="${asset("79a7a.png")}" alt="Phòng học IT003.P12">`,
    "",
    "hero-card",
  );
  const todos = card(
    "Việc cần làm",
    `${[
      ["Quiz BST", "Hết hạn 23:59 hôm nay", "Gấp", "amber"],
      ["Nộp bài nhóm 1", "Thứ Năm", "Nhóm", "blue"],
      ["Đọc chương 6 · AVL", "Tuần sau", "", ""],
    ]
      .map(
        ([t, s, p, c], i) =>
          `
            <label class="todo-row">
              <input type="checkbox" data-todo="${i}"><span
              class="grow"><strong>${t}</strong><small>${s}</small></span>${p ? pill(p, c) : ""}
            </label>`,
      )
      .join("")}`,
  );
  const engagement = card(
    "Mức độ tham gia",
    `<div class="row between">
        <div>
          <div class="stat-value">86%
          </div><small class="muted">Tham gia phát biểu</small>
        </div>
        <div>
          <div class="stat-value">9/10
          </div><small class="muted">Quiz hoàn thành</small>
        </div>
      </div>
      <div class="bars">
        ${[65, 78, 70, 86]
          .map(
            (v, i) => `
              <div class="bar-col">
                <i style="height:${v}%"></i><small>T${i + 7}</small>
              </div>`,
          )
          .join("")}</div>`,
    '<small class="muted">4 tuần</small>',
    "engagement-card",
  );
  const ds = ctx.state.classes || [];
  const myClasses = card(
    "Lớp của tôi",
    ds.length === 0
      ? `<p class="muted">Bạn chưa tham gia lớp nào</p>`
      : ds
          .map(
            (lop) =>
              `<a href="#/class-detail?ma=${esc(lop.ma_lop)}" class="my-class">${avatar({
                initial: lop.ten_lop[0],
                color: "#2f6bff",
              })}<span class="grow"><strong>${esc(
                lop.ten_lop,
              )}</strong></span>${icon("chevron")}</a>`,
          )
          .join(""),
    b("Nhập mã mời", "join-class", "small", "plus"),
  );
  return shell(
    ctx,
    `Xin chào, ${esc(ctx.state.displayName)}`,
    `<div class="dashboard-grid">${hero}${card("Hôm nay", schedule(), pill("3 buổi"))}</div>
      <div class="grid3">${todos}${engagement}${myClasses}</div>`,
    "Thứ Ba, 11/11/2026 · Tuần 10",
  );
}

const avatarStyles = avatarPresets.filter((p) => p.categories.includes(1));
export function prepare(ctx) {
    const s = ctx.state;
    const taken = new Set((s.sessionParticipants || []).map((p) => p.so_ghe).filter(Boolean));
    return `<main class="prepare">
      <div class="prepare-scene">
        <img class="avatar-preview" src="${asset(
        "0b7ca.png",
    )}" alt="Các mẫu avatar của lớp học"><span class="avatar-chip">● Avatar
          đang chọn: <b>${esc(s.avatarStyle)}</b></span>
      </div>
      <section class="card">${pill("Lớp đang diễn ra", "live")}<h1>${classTitle(ctx)}</h1>
        <p class="muted">${description}<br>${teacherName(ctx)} · Phòng ảo B4.02
        </p>
        <div class="row between wrap">
          <span>Avatar</span><span class="muted">${esc(s.displayName)} · ${esc(s.avatarStyle)} ${link(
        "Tùy biến",
        "avatar-studio",
        "ghost small",
    )}</span>
        </div>
        <div class="avatar-choices" role="radiogroup" aria-label="Chọn avatar">
          ${avatarStyles
            .map((p) =>
                b(
                    esc(p.title.split(" · ")[0]),
                    "avatar:" + p.name,
                    "small " + (s.avatarStyle === p.name ? "primary" : ""),
                    "",
                    `role="radio" aria-label="${esc(p.title)}" aria-checked="${s.avatarStyle === p.name}"`,
                ),
            )
            .join("")}
        </div>
        ${toggle("micro", s.micro, "Micro khi vào lớp")}
        <div class="row between">
          <span>Góc nhìn mặc định</span>
          <div class="segments">
            ${["2.5D", "Thứ nhất"]
            .map(
                (c, i) => `<button data-action="prepare-camera:${i}"
                  class="${s.defaultCamera === i ? "selected" : ""}" aria-pressed="${s.defaultCamera === i
                    }">${c}</button>`,
            )
            .join("")}
          </div>
        </div>
        <div class="row between">
            <span>Chỗ ngồi</span>
            <strong style="font-size:13px">${s.selectedSeat ? 'Ghế ' + s.selectedSeat : 'Chưa chọn (tự do)' }</strong>
        </div>
        <div class="row wrap" style="gap:6px;margin-top:8px">
            ${Array.from({ length: 30 }, (_, idx) => {
                const n = idx + 1;
                const busy = taken.has(n);
                const picked = s.selectedSeat === n;
                return b(
                    String(n), "pick-seat:" + n, "small " + (picked ? "primary" : ""), "",
                    busy ? 'disabled title="Đã có người ngồi"' : "",
                );
            }).join("")}
        </div>
        ${toggle("follow", s.follow, "Theo giảng viên tự động")}
        <div class="notice">
          ✓ Kiểm tra kết nối: 42 ms · WebGL 2 · Chất lượng đồ họa: Tự động <small>(Demo)</small>
        </div>
        ${b("Vào lớp học", "enter-room", "primary wide", "enter")}${link(
          "Quay lại",
          "student",
          "ghost wide",
        )}
      </section>
    </main>`;
}

export function profile(ctx) {
    const s = ctx.state;
    const isTeacher = ctx.teacher;
  return shell(
    ctx,
    "Hồ sơ & Thông tin tài khoản",
    `<form data-form="profile" class="profile-grid">
        <section class="card profile-card">
          <div class="profile-avatar"><img src="${asset("0b7ca.png")}" alt="Avatar 3D đang chọn">
          </div>
          <div class="row wrap" style="justify-content:center">
            ${pill((isTeacher ? "Giảng viên · " : "Sinh viên · ") + esc(s.avatarStyle.split(" ·")[0]), "blue")}${pill(
              "Đang hoạt động",
              "green",
            )}
          </div>
          <h2>${esc(s.avatarStyle)}</h2>
          <p class="muted">
            Avatar hiển thị trong lớp 3D và phòng thảo luận nhóm. Trang phục và màu áo đồng bộ với
            tùy chỉnh bên dưới.
          </p>
          ${link("Mở Studio chọn Avatar", "avatar-studio", "primary wide", "profile")}<small
          class="muted">Chọn nhân vật, kiểu tóc và phụ kiện</small>
        </section>
        <section class="card">
          <div class="card-heading">
            <div>
              <h2>${isTeacher ? "Thông tin giảng viên" : "Thông tin sinh viên"}</h2>
              <p class="muted small-text">
                Dữ liệu hồ sơ đồng bộ từ Cổng Đào tạo ĐH Công nghệ Thông tin (SSO UIT)
              </p>
            </div>${pill((isTeacher ? "Mã GV " : "MSSV ") + esc(s.userCode || ""), "blue")}</div>
          <div class="grid2">
            ${field("Họ và tên", "ho_ten", s.displayName || "", "text", "required")}
            ${field(isTeacher ? "Mã giảng viên" : "Mã số sinh viên", "userCode", s.userCode || "", "text", "readonly")}
            ${field("Email trường (@gm.uit.edu.vn)", "email", s.email || "", "email", isTeacher ? "" : "readonly")}
            ${field(
              "Số điện thoại liên lạc",
              "so_dien_thoai",
              s.phone || "",
              "tel",
              'inputmode="tel" pattern="[0-9 +]{9,15}" maxlength="15"',
            )}
            ${isTeacher ? field("Chuyên môn", "chuyen_mon", s.chuyenMon || "", "text") : ""}
            ${!isTeacher ? field("Ngày sinh", "ngay_sinh", s.ngaySinh || "", "date") : ""}
            ${!isTeacher ? field("Địa chỉ", "dia_chi", s.diaChi || "", "text") : ""}
          </div>
          <div class="notice" style="margin-top:16px">
            ✓ Tài khoản đã xác thực liên kết Single Sign-On UIT. Thông tin MSSV, Email và Ngành học
            được bảo vệ, chỉ đồng bộ từ phòng Đào tạo.
          </div>
          <h3 class="profile-sub">Tùy chỉnh avatar & trợ năng
          </h3>
          <div class="grid2">
            <label class="field">
              <span>Kiểu tóc</span>
              <select name="hair">
                ${[
                  ...new Set(
                    [s.hair, "Ngắn", "Đuôi ngựa", "Bím", "Bob"].filter(Boolean),
                  ),
                ]
                  .map(
                    (h) => `
                      <option ${s.hair === h ? "selected" : ""}>
                        ${h}
                      </option>`,
                  )
                  .join("")}
              </select>
            </label>
          </div>
          <div class="row between wrap" style="margin-top:14px"><span>Màu áo</span>
            <div class="row">
              ${["#e3e8ee", "#7ba487", "#233656", "#3eaaa1"]
                .map(
                  (c) => `<button type="button"
                    class="color-choice ${
                      s.shirtColor === c ? "selected" : ""
                    }" style="--choice:${c}"
                    data-action="shirt:${c}" aria-label="Màu áo ${c}" aria-pressed="${
                      s.shirtColor === c
                    }"></button>`,
                )
                .join("")}
            </div>
          </div>
          <div class="settings-grid" style="margin-top:12px">
            ${toggle("glasses", s.glasses, "Kính")}
            ${toggle("attention", true, "Hiển thị trạng thái “Cần chú ý” cho giảng viên")}
            ${toggle("reducedMotion", s.reducedMotion, "Giảm chuyển động camera")}
            ${toggle("captions", true, "Phụ đề tự động")}
          </div>
          <div class="form-error" aria-live="polite"></div>
          <div class="row between wrap" style="margin-top:22px">
            ${link("Quay lại Tổng quan", (isTeacher ? "teacher" : "student"), "", "back")}<button type="submit"
            class="btn primary">${icon("check")}Lưu thay đổi hồ sơ</button>
            <button type="button" class="btn" data-action="change-password">Đổi mật khẩu</button>
          </div>
        </section>
      </form>`,
    "Quản lý thông tin sinh viên và nhân vật 3D đại diện trong lớp học ảo UIT",
  );
}

const statCard = (value, label, color) =>
  `
    <section class="card stat-card" style="--accent:${color}">
      <div class="stat-value" style="color:${color}">
        ${value}
      </div>
      <div class="stat-label">${label}</div>
    </section>`;
const pendingSubmissions = [
  ["Bài tập 1 · Cây nhị phân và ứng dụng", "Trần Quốc Bảo · IT003.P12"],
  ["Bài tập 1 · Cây nhị phân và ứng dụng", "Lê Ngọc Lan · IT003.P12"],
  ["Báo cáo nhóm 5 · Duyệt cây", "Châu Thành Đạt · IT003.P12"],
];
export function teacherDashboard(ctx) {
  const live = `<section class="card live-class">
      <div class="live-head">
        <div>${pill("Lớp đang diễn ra", "live")}<h2>${classTitle(ctx)}</h2>
          <p class="muted">Buổi 11: Cây nhị phân tìm kiếm (BST) · 07:30 – 10:45 · Phòng ảo B4.02
          </p>
        </div>
        <div class="row wrap live-actions">
          ${link("Sơ đồ & Tương tác", "monitor", "small", "chart")}${link(
            "Điểm danh",
            "attendance",
            "small",
            "check",
          )}${link("Bản ghi", "recordings", "small", "video")}${link(
            "Bảng điều khiển 3D",
            `${ctx.state.activeSessionId ? "controls" : ctx.state.lopHienTai?.ma_lop ? `class-detail?ma=${encodeURIComponent(ctx.state.lopHienTai.ma_lop)}` : "classes"}`,
            "primary small",
            "cube",
          )}
        </div>
      </div>
      <div class="live-body">
        <div class="live-preview">
          <img src="${asset("79a7a.png")}" alt="Lớp học IT003.P12 đang diễn ra"><span
          class="rec-badge">● REC 42:18</span>
          <div class="row">
            ${link("Trình chiếu Slide", "presenting", "small", "board")}${link(
              "Chia nhóm",
              "groups-setup",
              "small light",
              "group",
            )}
          </div>
        </div>
        <div class="live-stats">
          <div class="mini-stat"><small>Tỉ lệ chú ý trung bình</small>
            <div class="row between">
              <strong class="green-text">88%</strong>${pill("Tích cực", "green")}
            </div>
            <div class="progress green"><i style="width:88%"></i>
            </div>
          </div>
          <div class="mini-stat"><small>Yêu cầu phát biểu</small>
            <div class="row between">
              <strong class="amber-text">3 sinh viên</strong>${pill("Đang chờ", "amber")}
            </div>
          </div>
          <div class="mini-stat"><small>Quiz nhanh trong buổi</small>
            <div class="row between">
              <strong>Độ chính xác: 86%</strong>${link("+ Tạo quiz", "quiz-editor", "small")}
            </div>
          </div>
        </div>
      </div>
    </section>`;
  const week = card(
    "Lịch dạy tuần này",
    [
      ["Thứ 3 · 07:30", "IT003.P12", "Đang dạy", "live"],
      ["Thứ 3 · 13:00", "IT003.P13", "Chiều nay", ""],
      ["Thứ 5 · 07:30", "IT003.P11", "Sắp tới", ""],
    ]
      .map(
        ([t, c, p, k], i) =>
          `<div class="schedule-row ${i ? "" : "current"}"><time>${t}</time>
              <div class="grow"><strong>${c}</strong>Cấu trúc dữ liệu · Buổi 11
              </div>${pill(p, k)}</div>`,
      )
      .join(""),
    '<small class="muted">Tuần 11</small>',
  );
  const grading = card(
    "Bài nộp chờ chấm",
    `
      <div class="stack-tight">
        ${pendingSubmissions
          .map(
            ([t, w]) => `
              <div class="submission-row">
                ${icon("file")}<span class="grow"><strong>${t}</strong><small>${w}</small></span>${link(
                  "Chấm",
                  "grading",
                  "small",
                )}
              </div>`,
          )
          .join("")}
      </div>`,
    link("Xem tất cả (3) →", "grading", "ghost small"),
  );
  const ds = ctx.state.classes || [];
  const classList = card(
    "Danh sách lớp đang giảng dạy",
    ds.length === 0
      ? `<p class="muted">Chưa có lớp nào.
        </p>`
      : `<div class="grid3 compact">${ds
          .map(
            (lop) => ` <a class="class-mini" href="#/class-detail?ma=${encodeURIComponent(lop.ma_lop)}">
                <strong>${esc(lop.ten_lop)}</strong><small>Mã mời: ${esc(lop.ma_moi)}</small></a>`,
          )
          .join("")}</div>`,
    link("Quản lý lớp học ", "classes", "ghost small"),
  );
  return shell(
    ctx,
    `Xin chào, ${esc(ctx.state.displayName)}`,
    `
      <div class="grid4">
        ${statCard("3", "Tiết giảng tuần này", "#2f6bff")}${statCard(
          "3",
          "Bài nộp chờ chấm",
          "#e5a10b",
        )}${statCard("2.5h", "Giờ giảng hoàn thành", "#16a34a")}${statCard(
          "28/30",
          "SV đang trong lớp trực tiếp",
          "#14b8a6",
        )}
      </div>
      <div class="dashboard-grid">${live}${week}</div>
      <div class="dashboard-grid reverse">${grading}${classList}</div>`,
    `${ds.length} lớp phụ trách · 1 lớp đang diễn ra`,
      `${link("Chấm bài", "grading", "", "task")}${link("Vào lớp học", `${ctx.state.activeSessionId ? "controls" : ctx.state.lopHienTai?.ma_lop ? `class-detail?ma=${encodeURIComponent(ctx.state.lopHienTai.ma_lop)}` : "classes"}`, "primary", "monitor")}`,
  );
}

export function classes(ctx) {
  const tab = ctx.state.classFilter === 1 ? 1 : 0;
  const policy = [
    ["autoRecord", "Tự động ghi hình phiên giảng 3D", true],
    ["attentionAlert", "Bật viền chú ý khi SV mất tập trung", true],
    ["selfMic", "Cho phép sinh viên bật micro tự do", false],
    ["openEarly", "Mở phòng học trước 15 phút", true],
    ["syncBoard", "Đồng bộ bảng viết và camera của giảng viên", true],
    ["remindHomework", "Thông báo nhắc nộp bài tự động", true],
  ];

  const ds = ctx.state.classes || [];

  const list =
    ds.length === 0
      ? `<div class="notice">Bạn chưa có lớp nào.
        </div>`
      : `<div class="grid3">${ds
          .map(
            (lop) => `
              <a href='#/class-detail?ma=${encodeURIComponent(lop.ma_lop)}' class="card class-card" data-search="${esc(lop.ten_lop)}">                
                <h2>${esc(lop.ten_lop)}</h2>                
                <p>Mã mời: <b>${esc(lop.ma_moi)}</b>
                </p>
                <small class="muted">Tạo lúc ${esc(lop.tao_luc)}</small>            
              </a>`,
          )
          .join("")}</div>`;

  const scheduleTable = card(
    "Lịch giảng dạy tuần này",
    `<div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Thứ
              </th>
              <th>Giờ
              </th>
              <th>Lớp
              </th>
              <th>Phòng ảo
              </th>
              <th>Nội dung
              </th>
              <th>
              </th>
            </tr>
          </thead>
          <tbody>${[
            [
              "Thứ 3",
              "07:30 – 10:45",
              "IT003.P12",
              "B4.02",
              "Buổi 11 · Cây BST",
              "live",
            ],
            [
              "Thứ 3",
              "13:00 – 16:15",
              "IT003.P13",
              "B4.04",
              "Buổi 11 · Cây BST",
              "",
            ],
            [
              "Thứ 5",
              "07:30 – 10:45",
              "IT003.P11",
              "B4.02",
              "Buổi 11 · Cây BST",
              "",
            ],
          ]
            .map(
              ([d, h, c, r, n, k]) =>
                `<tr>
                    <td>${d}</td>
                    <td>${h}</td>
                    <td><strong>${c}</strong>
                    </td>
                    <td>${r}</td>
                    <td>${n}</td>
                    <td>${k ? pill("Đang dạy", "live") : pill("Sắp tới")}</td>
                  </tr>`,
            )
            .join("")}</tbody>
        </table>
      </div>`,
  );
  return shell(
    ctx,
    "Quản lý lớp học",
    `<div class="row between wrap">
        <div class="segments" role="tablist">${[
          [`Danh sách lớp phụ trách (${ds.length})`, "classes"],
          ["Lịch giảng dạy tuần này", "calendar"],
        ]
          .map(
            ([v, i], n) =>
              `<button class="${tab === n ? "selected" : ""}" data-action="class-filter:${n}"
                role="tab" aria-selected="${tab === n}">${v}</button>`,
          )
          .join("")}</div>
        <div class="row">
          ${b("Lọc môn học", "filter-classes", "", "filter")}${b(
            "Tạo lớp mới",
            "create-class",
            "primary",
            "plus",
          )}
        </div>
      </div>
      ${tab ? scheduleTable : list}${card(
        "Chính sách chung cho các phòng học ảo",
        `
          <div class="settings-grid three">
            ${policy.map(([n, label, on]) => toggle(n, on, label)).join("")}
          </div>`,
      )}`,
    "Danh sách lớp học phần · tiến độ giảng dạy và chính sách phòng học ảo",
  );
}

export function myClasses(ctx) {
  const ds = ctx.state.classes || [];

  const list =
    ds.length === 0
      ? `<div class="notice">Bạn chưa có lớp nào.
        </div>`
      : `<div class="grid3">${ds
          .map(
            (lop) => `
              <a href='#/class-detail?ma=${esc(lop.ma_lop)}' 
              class="card class-card" data-search="${esc(lop.ten_lop)}">            
                <h2>${esc(lop.ten_lop)}</h2>
              </a>`,
          )
          .join("")}</div>`;

  const nut = b("Nhập mã mời", "join-class", "primary", "plus");

  return shell(ctx, "Lớp của tôi", `${nut}${list}`);
}

export function classDetail(ctx) {
  const lop = ctx.state.classDetail;
  const members = ctx.state.classMembers || []
  const back = ctx.teacher ? '#/classes' : '#/my-classes'; 

  if (ctx.state.classDetailError)
    return shell(
      ctx,
      "Chi tiết lớp",
      `<div class="notice">${esc(ctx.state.classDetailError)}</div>
        <a href="${back}">Quay lại danh sách lớp</a>`,
    );

  if (!lop)
    return shell(ctx, "Chi tiết lớp", '<div class="notice">Đang tải</div>');
  const sessions = ctx.state.classSessions || [];
    const statusPill = (st) =>
        st === 'DANG_DIEN_RA' ? pill('Đang diễn ra', 'live')
            : st === 'CHO' ? pill('Đang chờ', 'amber')
                : pill('Đã kết thúc');
    const sessionActions = (buoi) => {
        const id = esc(buoi.ma_buoi)
        if (buoi.trang_thai === 'KET_THUC') return '<span class="muted">Đã kết thúc</span>';
        if (buoi.trang_thai === 'CHO') {
            return ctx.teacher ?
                `${b('Bắt đầu', 'start-session:' + id, 'small primary')}
             ${b('Vào buổi', 'join-session:' + id, 'small')}
             ${b('Kết thúc', 'end-session:' + id, 'small danger')}`
                : b('Vào phòng chờ', 'join-session:' + id, 'small primary');
        }
        return ctx.teacher ?
            `${b('Vào lớp', 'join-session:' + id, 'small primary')}
         ${b('Kết thúc', 'end-session:' + id, 'small danger')}`
            : b('Tham gia', 'join-session:' + id, 'small primary');
    }
    const sessionCard = card(
        'Buổi học trực tuyến', sessions.length === 0 ? '<p class="muted">Lớp chưa có buổi học nào</p>'
        : `<div class="table-wrap"><table>
        <thead>
            <tr>
                <th>STT</th>
                <th>Trạng thái</th>
                <th>Tạo lúc</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Thao tác</th>
            </tr>
        </thead>
        <tbody>${sessions.map((buoi, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${statusPill(buoi.trang_thai)}</td>
                <td>${esc(buoi.tao_luc)}</td>
                <td>${esc(buoi.bat_dau || '')}</td>
                <td>${esc(buoi.ket_thuc || '')}</td>
                <td><div class="row wrap">${sessionActions(buoi)}</div></td>
            </tr>`).join('')}
        </tbody></table></div>`, ctx.teacher ? b('Mở buổi học mới', 'create-session', 'primary small') : '',
    );
  const memberTable = card('Danh sách thành viên', members.length === 0 ? '<p class="muted">Lớp chưa có sinh viên</p>' 
                                                                        : `<div class="table-wrap"><table>
                                                                                                    <thead>
                                                                                                      <tr>
                                                                                                        <th>STT</th>
                                                                                                        <th>Họ tên</th>
                                                                                                        <th>MSSV</th>
                                                                                                        <th>Tham gia lúc</th>
                                                                                                        ${ctx.teacher ? '<th>Xóa sinh viên</th>' : ''}
                                                                                                      </tr>
                                                                                                    </thead>
                                                                                                    <tbody>${members.map((sv, i) => `
                                                                                                      <tr>
                                                                                                        <td>${i+1}</td>
                                                                                                        <td>${esc(sv.ho_ten)}</td>
                                                                                                        <td>${esc(sv.ma_sinh_vien)}</td>
                                                                                                        <td>${esc(sv.tham_gia_luc)}</td>
                                                                                                        ${ctx.teacher ? `<td>${b('Xóa', 'kick-member:' + esc(sv.ma_sinh_vien), 'small danger')}</td>` : ''}
                                                                                                      </tr> `).join('')}
                                                                                                    </tbody>
                                                                                                  </table>
                                                                                                </div>`)                    
  const action = ctx.teacher ? `<div class="row wrap">${b('Đổi tên lớp', 'rename-class')} ${b('Đổi mã mời', 'regen-code')} ${b('Xóa lớp', 'delete-class', 'danger')}</div>` : `<div class="row wrap">${b('Rời lớp', 'leave-class', 'danger')}</div>`;
  return shell(
    ctx,
    esc(lop.ten_lop),
    `        
      <section class="card">            
        <p>Mã mời: <b>${esc(lop.ma_moi)}</b>
        </p>            
        <p>Ngày tạo: ${esc(lop.tao_luc)}</p>
        <p>Tên giáo viên: ${esc(lop.ten_giao_vien)}</p>
        ${action}
        <a href="${back}">Quay lại danh sách lớp</a>
      </section>
      ${sessionCard}
      ${memberTable}
      `,
  );
}

export function monitor(ctx) {
  return shell(
    ctx,
    "Theo dõi lớp học · IT003.P12",
    `<div class="grid4">${[
      ["28/30", "Có mặt", ""],
      ["2/30", "Vắng", "#8b97ab"],
      ["3", "Giơ tay", "#d99908"],
      ["1", "Cần chú ý", "#e36348"],
    ]
      .map(([v, l, c]) =>
        card(
          "",
          `<div class="stat-value" style="color:${c}">${v}</div>
            <div class="stat-label">${l}</div>`,
        ),
      )
      .join("")}</div>
      <div class="dashboard-grid">${card(
        "Sơ đồ chỗ ngồi",
        `<div class="board-label">Bảng · Màn hình
          </div>
          <div class="seat-grid">
            ${students
              .map(
                (s, i) => `<button class="seat ${
                  [3, 11].includes(i)
                    ? "raised"
                    : i === 12
                      ? "attention"
                      : i >= 28
                        ? "absent"
                        : ""
                }"
                  data-action="inspect-student:${s.id}" title="${esc(s.name)}">${avatar(
                    s,
                    "small",
                  )}<span>${esc(s.short.split(" ").at(-1))}</span></button>`,
              )
              .join("")}
          </div>`,
        `
          <div class="row wrap">
            ${pill("Đang nghe", "blue")}${pill("Ghi chép", "purple")}${pill("Giơ tay", "amber")}${pill(
              "Cần chú ý",
              "red",
            )}${pill("Vắng mặt")}
          </div>`,
      )}${card("Tham gia theo thời gian", bars())}
      </div>
      <div class="grid3">
        ${card(
          "Gợi ý",
          '<div class="notice warning"><strong>Huỳnh Hoàng Nam</strong><p style="font-size:12px">Không tương tác 12 phút. Có thể gửi câu hỏi nhẹ nhàng.</p></div><p class="muted" style="font-size:12px;margin-top:16px">3 bạn giơ tay</p>',
        )}
      </div>`,
    "Trạng thái là tín hiệu tương tác trên giao diện, không phải đánh giá học viên",
    `${link("Điểm danh buổi này", "attendance", "", "check")}${b("Xuất báo cáo", "export-attendance", "", "document")}`,
  );
}

export function attendance(ctx) {
  const s = ctx.state;
  const labels = ["Có mặt", "Vắng", "Có phép"];
  const order = [0, 2, 1];
  const marks = students.map(
    (st, i) => s.attendance[st.id] ?? (i < 28 ? 0 : 1),
  );
  const count = (k) => marks.filter((m) => m === k).length;
  return shell(
    ctx,
    "Danh sách & điểm danh",
    card(
      "",
      `<div class="row between wrap" style="margin-bottom:14px">
          <div class="segments" role="tablist">
            ${["IT003.P11", "IT003.P12", "IT003.P13"]
              .map(
                (c, i) => `<button class="${
                  (s.attendanceClass ?? 1) === i ? "selected" : ""
                }" data-action="attendance-class:${i}"
                  role="tab" aria-selected="${(s.attendanceClass ?? 1) === i}">${c}</button>`,
              )
              .join("")}
          </div>
          <div class="row wrap">
            ${pill(count(0) + " Có mặt", "green")}${pill(count(2) + " Có phép", "amber")}${pill(
              count(1) + " Vắng",
              "red",
            )}
          </div>
        </div>
        <div class="row between wrap" style="margin-bottom:14px">
          <small class="muted">Buổi 11 · Thứ Ba, 11/11/2026 · Danh sách sinh viên theo phòng học
            ảo</small>
          <div class="row">
            <div class="segments">
              ${[
                "Tất cả (30)",
                "Có mặt (" + count(0) + ")",
                "Vắng (" + count(1) + ")",
              ]
                .map(
                  (v, i) => `<button
                    data-action="attendance-filter:${i}" class="${
                      s.attendanceFilter === i ? "selected" : ""
                    }">${v}</button>`,
                )
                .join("")}
            </div>
            <input name="roster-search" placeholder="Tìm tên hoặc MSSV" aria-label="Tìm sinh viên"
            style="max-width:220px">
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                ${[
                  "STT",
                  "Sinh viên",
                  "MSSV",
                  "Vào lớp",
                  "Trạng thái",
                  "Tham gia",
                  "Trạng thái điểm danh",
                ]
                  .map(
                    (t) => `
                      <th>
                        ${t}
                      </th>`,
                  )
                  .join("")}
              </tr>
            </thead>
            <tbody>${students
              .map((st, i) => ({ st, i, mark: marks[i] }))
              .filter(({ mark }) =>
                s.attendanceFilter === 1
                  ? mark === 0
                  : s.attendanceFilter === 2
                    ? mark === 1
                    : true,
              )
              .map(
                ({ st, i, mark }) =>
                  `<tr data-search="${esc(st.name + " " + st.id)}">
                      <td>${i + 1}</td>
                      <td>
                        <div class="row">${avatar(st, "small")}<strong>${esc(st.name)}</strong>
                        </div>
                      </td>
                      <td>${st.id}</td>
                      <td>${mark === 1 ? "—" : "07:" + String(28 + (i % 9)).padStart(2, "0")}</td>
                      <td>
                        ${
                          mark === 1
                            ? '<span class="muted">—</span>'
                            : `<span class="status-tag ${
                                i % 3 === 1 ? "note" : i % 4 === 3 ? "hand" : ""
                              }">${
                                i % 3 === 1
                                  ? "Ghi chép"
                                  : i % 4 === 3
                                    ? "Giơ tay"
                                    : "Đang nghe"
                              }</span>`
                        }
                      </td>
                      <td>
                        <div class="row">
                          <div class="progress">
                            <i style="width:${mark === 1 ? 0 : st.participation}%"></i>
                          </div>${mark === 1 ? 0 : st.participation}%
                        </div>
                      </td>
                      <td>
                        <div class="segments attendance-marks">
                          ${order
                            .map(
                              (k) =>
                                `<button data-action="mark:${st.id}:${k}" class="${
                                  mark === k ? "selected mark-" + k : ""
                                }" aria-pressed="${
                                  mark === k
                                }">${labels[k]}</button>`,
                            )
                            .join("")}
                        </div>
                      </td>
                    </tr>`,
              )
              .join("")}</tbody>
          </table>
        </div>`,
    ),
    "IT003.P12 · Lớp học ảo · Buổi 11 · Điểm danh tự động theo giờ vào phòng · chờ giảng viên xác nhận",
    b(
      s.attendanceConfirmed ? "Đã xác nhận (Demo)" : "Xác nhận điểm danh",
      "confirm-attendance",
      "primary",
      "check",
    ),
  );
}

const quizDocText = `TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN – ĐHQG-HCM
KHOA KHOA HỌC MÁY TÍNH
GIÁO TRÌNH CẤU TRÚC DỮ LIỆU VÀ GIẢI THUẬT (IT003)

CHƯƠNG 5: CÂY NHỊ PHÂN TÌM KIẾM (BINARY SEARCH TREE – BST)
5.1 Định nghĩa: mọi nút thỏa khóa cây con trái < khóa nút gốc < khóa cây con phải.
5.2 Các phép duyệt: NLR, LNR (cho dãy tăng dần), LRN.
5.3 Thao tác chèn (Insert): đệ quy theo nhánh, cấp phát nút lá mới khi gặp nullptr.
5.4 Tìm kiếm: so sánh khóa và loại trừ một nửa nhánh cây.`;
export function quizEditor(ctx) {
  const s = ctx.state;
  const mode = s.quizMode || "ai";
  const banner = `<section class="live-banner">
      <div class="grow">
        <div class="row wrap">
          ${pill("Phiên học đang diễn ra", "live")}<small><b>IT003.P12</b></small><small>Phòng ảo
            B4.02</small>
        </div>
        <strong>Tạo Quiz phát trực tiếp cho buổi học: Buổi 11 · Cây nhị phân tìm kiếm
          (BST)</strong><small class="muted">Có 28/30 sinh viên đang online trong phòng học 3D sẵn
          sàng nhận đề thi.</small>
      </div>
      ${b("Phát ngay cho lớp (IT003.P12)", "publish-quiz", "primary", "play")}${link(
        "Quay lại lớp học",
        "controls",
        "",
        "monitor",
      )}
    </section>`;
  const tabs = `<div class="row wrap tab-row" role="tablist">${[
    ["ai", "Tạo từ tài liệu (AI Document Import)", "document"],
    ["manual", "Tạo thủ công (Create Manually)", "pen"],
  ]
    .map(
      ([k, l, i]) =>
        `<button class="tab-btn ${mode === k ? "active" : ""}" data-action="quiz-mode:${k}"
          role="tab" aria-selected="${mode === k}">${icon(i)}${l}</button>`,
    )
    .join("")}</div>`;
  const doc = s.quizDoc;
  const ai = `<div class="grid2 quiz-ai">
      <section class="card">
        <div class="card-heading">
          <h2>${icon("upload")} Tải lên tài liệu học tập (Bước 1, 2, 3)
          </h2>
          ${pill("PDF, DOCX, DOC (Tối đa 25MB)")}
        </div>
        <label class="file-drop ${doc ? "has-file" : ""}">
          ${
            doc
              ? `<span class="row">${pill("PDF", "blue")}<strong>${esc(
                  doc.name,
                )}</strong><small>(${esc(
                  doc.size,
                )})</small></span><small class="green-text">● Đã trích xuất thành công
                  (${doc.pages} trang · ${doc.words} từ)</small><small>Nhấn để thay thế tệp</small>`
              : `${icon(
                  "upload",
                )}<strong>Kéo thả hoặc chọn tài liệu bài giảng</strong><small>PDF, DOCX,
                  DOC · tối đa 25 MB</small>`
          }<input type="file" id="quiz-doc" accept=".pdf,.docx,.doc"
          aria-label="Tải lên tài liệu tạo quiz">
        </label>
        ${
          s.quizDocError
            ? `
              <p class="form-error" role="alert">
                ${esc(s.quizDocError)}
              </p>`
            : ""
        }${
          doc
            ? `
              <div class="doc-preview">
                <div class="row between wrap">
                  <small><b>Bước 4: Xem trước văn bản đã trích xuất</b></small><small>${doc.pages}
                    trang · ${doc.words} từ ${pill("Đã xác thực nội dung", "green")}</small>
                </div>
                <pre tabindex="0" aria-label="Văn bản trích xuất">${esc(quizDocText)}</pre><small
                class="muted">ⓘ Giáo viên xác nhận nội dung trên trước khi bấm tạo câu hỏi. Demo:
                  văn bản trích xuất được mô phỏng.</small>
              </div>`
            : ""
        }${b(
          s.quizGenerating
            ? "Đang phân tích tài liệu…"
            : "Phân tích tài liệu & Tạo bộ câu hỏi Quiz (Bước 6)",
          "generate-quiz",
          "primary wide",
          "sparkle",
          !doc || s.quizGenerating ? "disabled" : "",
        )}
      </section>
      <section class="card">
        <div class="card-heading">
          <h2>${icon("filter")} Cấu hình Quiz (Bước 5)
          </h2>${pill("Kiểm soát tham số")}</div>
        <div class="stack">
          <label class="field">
            <span>Số lượng câu hỏi</span>
            <select name="aiCount">
              ${[
                "3 câu hỏi",
                "5 câu hỏi tiêu chuẩn (Khuyên dùng)",
                "10 câu hỏi",
              ]
                .map(
                  (v, i) => `
                    <option ${i === 1 ? "selected" : ""}>
                      ${v}
                    </option>`,
                )
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>Dạng câu hỏi</span>
            <select name="aiType">
              <option>
                Trắc nghiệm 4 lựa chọn (Multiple Choice)
              </option>
              <option>
                Đúng / Sai
              </option>
              <option>
                Điền khuyết
              </option>
            </select>
          </label>
          <div class="field"><span>Độ khó</span>
            <div class="segments wide">
              ${["Dễ (Nhận biết)", "Trung bình", "Khó (Vận dụng)"]
                .map(
                  (v, i) => `<button
                    type="button" data-action="quiz-level:${i}" class="${
                      (s.quizLevel ?? 1) === i ? "selected" : ""
                    }" aria-pressed="${(s.quizLevel ?? 1) === i}">${v}</button>`,
                )
                .join("")}
            </div>
          </div>
          <label class="field">
            <span>Ngôn ngữ câu hỏi</span>
            <select name="aiLang">
              <option>
                Tiếng Việt
              </option>
              <option>
                English
              </option>
            </select>
          </label>
          ${field(
            "Ưu tiên câu hỏi về nội dung nào?",
            "aiFocus",
            "Tập trung vào thuật toán chèn cây nhị phân tìm kiếm và độ phức tạp",
          )}
          <div class="notice">
            ⓘ <b>Nguyên tắc Grounding:</b> AI chỉ trích xuất từ nội dung tài liệu tải lên, kèm số
            trang và đoạn trích nguồn để giảng viên kiểm chứng.
          </div>
        </div>
      </section>
    </div>`;
  const manual = `
    <form id="quiz-editor" data-form="quiz-editor" class="dashboard-grid">
      ${card(
        "",
        `
          <div class="stack">
            ${field("Tiêu đề", "title", s.quizTitle)}
            <label class="field">
              <span>Câu hỏi 1</span><textarea name="question"
              required>${esc(s.quizQuestion)}</textarea>
            </label>
            <div class="stack">
              ${s.quizOptions
                .map(
                  (v, i) => `
                    <label class="row">
                      <input type="radio" name="correct" value="${i}" ${
                        s.quizCorrect === i ? "checked" : ""
                      } required aria-label="Đáp án đúng ${String.fromCharCode(
                        65 + i,
                      )}"><input name="option${i}" value="${esc(
                        v,
                      )}" aria-label="Đáp án ${String.fromCharCode(65 + i)}" required>${iconButton(
                        "Xóa đáp án " + String.fromCharCode(65 + i),
                        "remove-option:" + i,
                        "close",
                        "ghost small",
                      )}
                    </label>`,
                )
                .join("")}
            </div>
            ${b("+ Thêm đáp án", "add-option", "ghost")}
          </div>`,
      )}${card(
        "Thiết lập",
        `
          <div class="stack">
            ${field(
              "Thời gian mỗi câu (giây)",
              "duration",
              s.quizDuration,
              "number",
              'min="5" max="600" required',
            )}
            <label class="field">
              <span>Hình thức</span>
              <select name="quizMode">
                <option>
                  Luyện tập
                </option>
                <option>
                  Tính điểm
                </option>
              </select>
            </label>
            ${toggle("revealResults", true, "Hiện kết quả sau khi đóng")}
            ${toggle("anonymousResults", true, "Ẩn danh trên bảng kết quả")}
            ${toggle("sendToGroups", false, "Gửi cho phòng nhóm")}
            <h3>
              Kết quả lần trước
            </h3>
            ${[3, 19, 1, 1]
              .map(
                (v, i) => `
                  <div class="row">
                    <strong>${String.fromCharCode(65 + i)}</strong>
                    <div class="progress grow">
                      <i style="width:${(v / 24) * 100}%;background:${
                        i === 1 ? "#16a34a" : "#cdd5e1"
                      }"></i>
                    </div>
                    ${v}
                  </div>`,
              )
              .join("")}
            <div class="row">
              ${b("Xem trước", "preview-quiz")}<button type="submit" class="btn primary">${icon(
                "play",
              )}Phát cho lớp</button>
            </div>
          </div>`,
      )}</form>`;
  return shell(
    ctx,
    "Tạo bài kiểm tra nhanh (Quiz)",
    `${banner}<div>
        <h2>Tạo bài kiểm tra nhanh (Quiz)
        </h2>
        <p class="muted small-text">
          Chọn phương thức: tạo thủ công hoặc tải tài liệu PDF/DOC/DOCX để trích xuất nội dung văn
          bản và tạo bộ câu hỏi.
        </p>
      </div>${tabs}${mode === "ai" ? ai : manual}`,
    "Ngân hàng Quiz · IT003.P12",
  );
}

export function announcements(ctx) {
  return shell(
    ctx,
    "Thông báo lớp học",
    `
      <div class="dashboard-grid">
        ${card(
          "",
          `
            <form data-form="announcement" class="stack">
              <label class="field">
                <span>Gửi tới</span>
                <div class="row wrap">
                  ${pill("IT003.P12 (30)", "blue")}${pill("Tất cả phòng nhóm")}${pill("Nhóm 3")}${b(
                    "+ Thêm",
                    "announcement-target",
                    "small",
                  )}
                </div>
              </label>
              <label class="field">
                <span>Nội dung</span><textarea name="message"
                required>${esc(ctx.state.announcementDraft)}</textarea>
              </label>
              <div class="row wrap">
                <label>
                  <input type="checkbox" name="banner" checked> Hiện dạng banner trong lớp 3D
                </label>
                <label>
                  <input type="checkbox" name="pin" checked> Ghim vào chat
                </label>
                <label>
                  <input type="checkbox" name="email"> Gửi email
                </label>
              </div>
              <div class="row">
                <button type="submit" class="btn primary">${icon("bell")}Gửi thông báo</button>${b(
                  "Lên lịch",
                  "schedule-announcement",
                  "ghost",
                )}
              </div>
              <p class="form-error" role="alert">
              </p>
            </form>`,
        )}${card(
          "Xem trước trong lớp",
          `
            <div style="position:relative">
              <img src="${asset("df311.png")}" alt="Phối cảnh xem trước thông báo"
              style="border-radius:10px">
              <div class="notice"
              style="position:absolute;top:15px;left:10px;right:10px;background:white;color:#27324a">
                <strong>Cô Ngọc Hân</strong>
                <p id="announcement-preview" style="font-size:11px">
                  ${esc(ctx.state.announcementDraft)}
                </p>
              </div>
            </div>
            <h3 style="margin:20px 0 12px">Đã gửi
            </h3>
            <div class="stack">
              ${ctx.state.announcements
                .map(
                  (t) => `
                    <div class="row">
                      ${icon("announcement")}<span class="grow" style="font-size:12px">${esc(
                        t,
                      )}</span>${pill("28 đã xem", "green")}
                    </div>`,
                )
                .join("")}
            </div>`,
        )}
      </div>`,
  );
}

function stepper(step) {
  return `
    <div class="stepper">
      ${["Thiết lập", "Xem trước phân nhóm", "Tạo phòng"]
        .map(
          (label, i) =>
            `<span class="step ${
              i + 1 === step ? "active" : i + 1 < step ? "done" : ""
            }"><i>${i + 1 < step ? "✓" : i + 1}</i>${label}</span>${
              i < 2 ? '<span class="step-line"></span>' : ""
            }`,
        )
        .join("")}
    </div>`;
}
export function groupsSetup(ctx) {
  const s = ctx.state;
  return shell(
    ctx,
    "Group Meeting · Thiết lập",
    `${stepper(1)}<div class="dashboard-grid">${card(
      "Cách chia nhóm",
      `<form data-form="groups-setup" class="stack">
          <div class="method-cards">${[
            ["random", "Ngẫu nhiên", "Hệ thống xáo trộn danh sách", "swap"],
            ["manual", "Thủ công", "Kéo thả từng sinh viên", "group"],
            [
              "saved",
              "Đội hình đã lưu",
              "Sử dụng đội hình lớp có sẵn (Option 3)",
              "members",
            ],
            ["balanced", "Cân bằng", "Theo điểm quiz & mức tham gia", "chart"],
            ["excel", "Nhập Excel", "Đối chiếu MSSV hoặc email", "document"],
          ]
            .map(
              ([key, t, sub, i]) =>
                `<button type="button" data-action="group-method:${key}" class="method-card ${
                  s.groupMethod === key ? "selected" : ""
                }" aria-pressed="${s.groupMethod === key}">${icon(
                  i,
                )}<strong>${t}</strong><small>${sub}</small></button>`,
            )
            .join("")}</div>
          <div class="grid3">
            ${field("Số nhóm", "groupCount", s.groupCount, "number", 'min="1" max="30" required')}
            ${field(
              "SV mỗi nhóm",
              "groupSize",
              Math.ceil(30 / s.groupCount),
              "number",
              'min="1" max="30" required',
            )}
            <label class="field">
              <span>Thời lượng</span>
              <select name="groupDuration">
                ${[5, 10, 15, 20, 30, 45, 60]
                  .map(
                    (m) => `
                      <option value="${m}" ${s.groupMinutes === m ? "selected" : ""}>
                        ${m} phút
                      </option>`,
                  )
                  .join("")}
              </select>
            </label>
          </div>
          ${field(
            "Chủ đề thảo luận",
            "groupTopic",
            "Ứng dụng và cài đặt cây nhị phân tìm kiếm (mỗi nhóm một chủ đề con)",
          )}${
            s.groupMethod === "excel"
              ? `
                <label class="file-drop">
                  ${icon("document")}<strong>Chọn file .xlsx hoặc .csv</strong><small>MSSV hoặc
                    Email · Nhóm · Họ tên (tùy
                    chọn)</small><input type="file" id="group-import" accept=".xlsx,.csv"
                  aria-label="Nhập danh sách phân nhóm">
                </label>
                ${b("Tải mẫu CSV", "download-group-template", "small")}
                <div id="import-status">
                  ${
                    s.importErrors.length
                      ? `
                        <div class="import-errors">
                          ${s.importErrors
                            .map(
                              (e) => `
                                <p>
                                  ${esc(e)}
                                </p>`,
                            )
                            .join("")}
                        </div>`
                      : s.imported
                        ? '<div class="notice success">Danh sách đã được kiểm tra. Tiếp tục để xem trước.</div>'
                        : ""
                  }
                </div>`
              : ""
          }${
            s.groupMethod === "saved"
              ? '<div class="notice">Dùng đội hình 6 nhóm đã lưu ở buổi 10.</div>'
              : ""
          }
          <p class="form-error" role="alert">
          </p>
          <button type="submit" class="btn primary">Xem trước phân nhóm ${icon("arrow")}</button>
        </form>`,
    )}${card(
      "Quyền trong phòng",
      `<div class="stack">${[
        ["groupWhiteboard", "board", "Bảng trắng chung", true],
        ["groupVoice", "micOn", "Voice trong nhóm", true],
        ["groupFiles", "share", "Chia sẻ tệp", true],
        ["groupPrivateChat", "chat", "Chat riêng 1-1", false],
        ["groupRecording", "record", "Ghi hình phòng", false],
      ]
        .map(
          ([n, i, l, on]) =>
            `<div class="row perm-row">${icon(i)}<span class="grow">${toggle(n, on, l)}</span>
              </div>`,
        )
        .join("")}
          <div class="notice">
            ${icon("lock")}Quyền được kiểm tra trên máy chủ cho từng sự kiện; sinh viên không có
            quyền quản trị của giảng viên.
          </div>
        </div>`,
    )}</div>`,
    "Bước 1/3 · Chọn cách chia và quyền của nhóm",
  );
}

function groupMembers(ctx, g, manual = false) {
  return `
    <div class="member-chips ${manual ? "drop-target" : ""}" data-group-drop="${g.id}">
      ${g.members
        .map((id) => {
          const s = studentById(id);
          return `<span class="member-chip" ${
            manual ? 'draggable="true"' : ""
          } data-student="${s.id}">${avatar(s, "small")}${esc(s.short)}${
            manual
              ? `
                <select aria-label="Chuyển ${esc(s.short)} sang nhóm" data-move-student="${s.id}">
                  ${ctx.state.groups
                    .map(
                      (o) => `
                        <option value="${o.id}" ${o.id === g.id ? "selected" : ""}>
                          ${o.id}
                        </option>`,
                    )
                    .join("")}
                </select>`
              : ""
          }</span>`;
        })
        .join("")}</div>`;
}
const groupColors = [
  "#18bfa7",
  "#f47b64",
  "#8960ee",
  "#e7a62e",
  "#2f6bff",
  "#51b74e",
];
export function groupsPreview(ctx, manual = false) {
  const groups = ctx.state.groups;
  const assigned = new Set(groups.flatMap((g) => g.members));
  const unassigned = students.filter((s) => !assigned.has(s.id));
  return shell(
    ctx,
    manual
      ? "Phân nhóm thủ công"
      : `Xem trước phân nhóm · ${{ excel: "Excel", balanced: "Cân bằng", saved: "Đội hình đã lưu" }[ctx.state.groupMethod] || "Ngẫu nhiên"}`,
    `${
      !manual
        ? '<div class="notice">✧ Đã cân bằng: mỗi nhóm có ít nhất 1 bạn tham gia > 85%, số thành viên các nhóm chênh nhau không quá 1.</div>'
        : ""
    }${
      manual
        ? `
          <div class="row between">
            <input name="member-search" placeholder="Tìm sinh viên chưa có nhóm"
            aria-label="Tìm thành viên" style="max-width:340px">${pill(
              unassigned.length + " chưa xếp nhóm",
              "amber",
            )}
          </div>`
        : ""
    }${
      unassigned.length
        ? card(
            "Chưa xếp nhóm",
            `
              <div class="member-chips drop-target" data-group-drop="0">
                ${unassigned
                  .map(
                    (
                      s,
                    ) => `<span class="member-chip" draggable="true" data-student="${s.id}">${avatar(
                      s,
                      "small",
                    )}${esc(s.short)}
                        <select aria-label="Xếp nhóm cho ${esc(
                          s.short,
                        )}" data-move-student="${s.id}">
                          <option value="0">
                            —
                          </option>
                          ${groups
                            .map(
                              (g) => `
                                <option value="${g.id}">
                                  ${g.id}
                                </option>`,
                            )
                            .join("")}
                        </select>
                      </span>`,
                  )
                  .join("")}
              </div>`,
          )
        : ""
    }
      <div class="grid3">
        ${groups
          .map(
            (g, i) => `
              <section class="card group-card" style="--accent:${groupColors[i % 6]}">
                <div class="group-card-head">
                  <h2>
                    <span class="group-number"
                    style="--group-color:${groupColors[i % 6]}">${g.id}</span>Nhóm ${g.id}
                  </h2>
                  <small class="muted">${g.members.length} SV</small>
                </div>
                <p class="group-topic">
                  ${esc(g.topic)}
                </p>
                ${groupMembers(ctx, g, manual)}
              </section>`,
          )
          .join("")}
      </div>`,
    manual
      ? "Kéo sinh viên giữa các nhóm · thay đổi lưu tự động"
      : `Bước 2/3 · ${assigned.size} sinh viên → ${groups.length} nhóm × ${Math.ceil(assigned.size / Math.max(1, groups.length))}`,
    `${!manual ? b("Xáo lại", "reshuffle", "", "swap") + link("Chỉnh thủ công", "groups-manual", "", "group") : ""}${b("Tạo " + groups.length + " phòng", "create-rooms", "primary", "check")}`,
  );
}

export function groupsOpen(ctx, monitoring = false) {
  const tags = [
    ["Đang thảo luận", "blue"],
    ["Đang code demo", "blue"],
    ["Cần hỗ trợ", "amber"],
    ["Viết slide", "blue"],
    ["Đã nộp bài", "green"],
    ["Đang thảo luận", "blue"],
  ];
  return shell(
    ctx,
    monitoring
      ? "Theo dõi phòng thảo luận"
      : `Đã tạo ${ctx.state.groups.length} phòng thảo luận`,
    `${!monitoring ? stepper(3) : ""}
      <div class="grid3">
        ${ctx.state.groups
          .map(
            (g, i) => `
              <section class="card group-card ${
                monitoring && i === 2 ? "needs-help" : ""
              }" style="--accent:${groupColors[i % 6]}">
                ${
                  monitoring
                    ? i === 0
                      ? `
                        <div class="group-preview-image">
                          <img src="${asset("group-scene.jpeg")}" alt="Phòng thảo luận Nhóm 1">${pill(
                            tags[i][0],
                            tags[i][1],
                          )}
                        </div>`
                      : `
                        <div class="group-mini">
                          ${g.members.map((id) => avatar(studentById(id), "small")).join("")}${pill(
                            tags[i % 6][0],
                            tags[i % 6][1],
                          )}
                        </div>`
                    : ""
                }
                <div class="group-card-head">
                  <h2>
                    ${
                      monitoring
                        ? ""
                        : `<span class="group-number"
                          style="--group-color:${groupColors[i % 6]}">${g.id}</span>`
                    }Nhóm ${g.id}${monitoring ? " · " + esc(g.topic) : ""}
                  </h2>
                  ${
                    !monitoring
                      ? pill(
                          `${i === 5 ? g.members.length - 1 : g.members.length}/${g.members.length} đã vào`,
                          i === 5 ? "amber" : "green",
                        )
                      : ""
                  }
                </div>
                ${
                  !monitoring
                    ? `
                      <p class="group-topic">
                        ${esc(g.topic)}
                      </p>
                      ${avatarStack(g.members.map((id) => students.findIndex((s) => s.id === id)))}`
                    : `
                      <div class="row between">
                        <small class="muted">${icon("bubble")} ${[38, 24, 9, 31, 42, 17][i % 6]}
                          tin</small><small class="muted">${[72, 55, 30, 64, 88, 47][i % 6]}% nhiệm
                          vụ</small>
                      </div>
                      <div class="progress" style="--bar:${groupColors[i % 6]}">
                        <i
                        style="width:${[72, 55, 30, 64, 88, 47][i % 6]}%;background:${groupColors[i % 6]}"></i>
                      </div>`
                }
                <div class="row between">
                  ${b("Vào phòng", "join-group:" + g.id, "small", "enter")}${
                    monitoring
                      ? iconButton(
                          "Nghe phòng Nhóm " + g.id,
                          "listen-group:" + g.id,
                          "speaker",
                          "ghost small",
                        ) +
                        iconButton(
                          "Chuyển thành viên Nhóm " + g.id,
                          "move-members:" + g.id,
                          "members",
                          "ghost small",
                        )
                      : b(
                          "Nhắn",
                          "message-group:" + g.id,
                          "small ghost",
                          "chat",
                        )
                  }
                </div>
              </section>`,
          )
          .join("")}</div>${
          monitoring
            ? card(
                "Bài nộp",
                `<div class="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Nhóm
                          </th>
                          <th>Tệp
                          </th>
                          <th>Người nộp
                          </th>
                          <th>Thời gian
                          </th>
                          <th>Trạng thái
                          </th>
                          <th>
                          </th>
                        </tr>
                      </thead>
                      <tbody>${[5, 1]
                        .map(
                          (n, i) => `<tr>
                              <td>
                                <div class="row">
                                  <span class="group-number"
                                  style="--group-color:${groupColors[n - 1]}">${n}</span>Nhóm ${n}
                                </div>
                              </td>
                              <td>${i ? "Nhom1_UngDungBST.pdf" : "Nhom5_DuyetCay.pdf"}</td>
                              <td>${i ? "Hồ Minh Khoa" : "Châu Thành Đạt"}</td>
                              <td>09:${i ? "18" : "12"}</td>
                              <td>${pill("Đã nộp", "green")}</td>
                              <td>${b("Xem & nhận xét", "review-submission:" + n, "small")}</td>
                            </tr>`,
                        )
                        .join("")}</tbody>
                    </table>
                  </div>`,
              )
            : card(
                "Thông báo đã gửi tới sinh viên",
                '<p style="font-size:12px">“Bạn được xếp vào Nhóm 1 · Ứng dụng của BST. Vào phòng ngay?” · [Vào phòng] [Để sau 30s]</p><p class="muted" style="font-size:11px;margin-top:8px">Demo: trạng thái vào phòng được mô phỏng.</p>',
              )
        }`,
    monitoring
      ? `${ctx.state.groups.length} phòng · còn ${ctx.timer} · 2 bài đã nộp`
      : `Sinh viên đã nhận thông báo và đang vào phòng · ${ctx.timer} còn lại`,
    monitoring
      ? `${b("+5 phút", "extend-groups", "", "reset")}${b("Phát thông báo", "broadcast", "", "announcement")}${link("Kết thúc & gọi về lớp", "recall", "danger")}`
      : `${b("Gửi tất cả phòng", "broadcast", "", "announcement")}${link("Theo dõi trực tiếp", "groups-monitor", "primary", "grid")}`,
  );
}

export function whiteboard(ctx) {
  const s = ctx.state;
  return `<main class="whiteboard-page">
      <header class="whiteboard-header"><span class="group-number">${s.currentGroup}</span>
        <div class="grow">
          <h1 style="font-size:19px">Bảng trắng · Nhóm ${s.currentGroup}</h1>
          <p class="muted" style="font-size:12px">
            Đồng bộ trực tiếp · 4 người đang xem · hiển thị trên bảng trong phòng 3D
            <small>(Demo)</small>
          </p>
        </div>
        ${avatarStack([6, 13, 2, 9])}${link("Xem trong phòng 3D", "group-room", "", "enter")}${b(
          "Xuất PNG",
          "export-whiteboard",
          "primary",
          "upload",
        )}
      </header>
      <section class="whiteboard-workspace">
        <div class="drawing-toolbar" role="toolbar" aria-label="Công cụ bảng trắng">${[
          ["pen", "pen", "Bút vẽ"],
          ["eraser", "ban", "Tẩy"],
          ["rectangle", "panel", "Hình chữ nhật"],
          ["circle", "record", "Hình tròn"],
          ["text", "document", "Văn bản"],
          ["note", "file", "Ghi chú"],
        ]
          .map(([k, i, l]) =>
            iconButton(
              l,
              "draw-tool:" + k,
              i,
              "small " + (s.drawTool === k ? "primary" : ""),
              `aria-pressed="${s.drawTool === k}"`,
            ),
          )
          .join("")}<span class="tool-sep"></span>${[
          "#141c2e",
          "#2f6bff",
          "#e5484d",
          "#16a34a",
          "#f5a524",
        ]
          .map(
            (c) => `<button
              type="button" class="swatch ${
                s.drawColor === c ? "selected" : ""
              }" style="--choice:${c}"
              data-action="draw-color:${c}" aria-label="Màu ${c}" aria-pressed="${
                s.drawColor === c
              }"></button>`,
          )
          .join("")}<input type="color" name="draw-color"
          value="${s.drawColor}" aria-label="Màu tùy chọn"><input type="range" name="draw-size"
          min="1" max="20" value="${s.drawSize}" aria-label="Độ dày nét"><span
          class="tool-sep"></span>${iconButton("Hoàn tác", "undo-drawing", "back", "small")}${iconButton(
            "Xóa bảng",
            "clear-drawing",
            "close",
            "small",
          )}
        </div>
        <canvas id="whiteboard-canvas" class="whiteboard-canvas"
        aria-label="Bảng trắng tương tác. Chọn công cụ rồi kéo để vẽ." tabindex="0"></canvas><span
        class="cursor-label" style="top:39%;left:63%">Lan</span><span class="cursor-label"
        style="top:65%;left:30%;background:#f47b64">An</span>
      </section>
    </main>`;
}

export function empty(ctx) {
  return shell(
    ctx,
    "Lớp học của tôi",
    card(
      "",
      `<div class="empty-state">
          <div class="state-icon">${icon("classes")}</div>
          <h2>Chưa có buổi học nào hôm nay
          </h2>
          <p>Khi giảng viên mở lớp, bạn sẽ nhận thông báo và có thể vào phòng chờ trước 10 phút.
          </p>
          <div class="row">
            ${link("Về tổng quan", "student", "primary")}${link(
              "Xem lịch học",
              "schedule",
              "",
              "calendar",
            )}
          </div>
        </div>`,
    ),
  );
}

export function extras(ctx) {
  const r = ctx.route;
  if (r === "schedule")
    return shell(ctx, "Lịch học", card("Hôm nay", schedule()));
  if (r === "student-quiz")
    return shell(
      ctx,
      "Bài tập & Quiz",
      card(
        "Kiểm tra nhanh · BST",
        `<p>3 câu hỏi · Luyện tập · Hết hạn 23:59 hôm nay
          </p>
          <div style="margin-top:18px">${link("Bắt đầu làm bài", "quiz", "primary", "quiz")}</div>`,
      ),
    );
  if (r === "materials")
    return shell(
      ctx,
      "Tài liệu giảng dạy",
      card(
        "",
        `<div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tài liệu
                  </th>
                  <th>Lớp
                  </th>
                  <th>Kích thước
                  </th>
                  <th>Chia sẻ
                  </th>
                  <th>
                  </th>
                </tr>
              </thead>
              <tbody>${sharedFiles
                .map(
                  ([n, size], i) => `<tr>
                      <td>
                        <div class="row">${icon("file")}<strong>${n}</strong>
                        </div>
                      </td>
                      <td>IT003.P11–P13
                      </td>
                      <td>${size}</td>
                      <td>${pill(i === 2 ? "Nháp" : "Đã chia sẻ", i === 2 ? "" : "green")}</td>
                      <td>${b("Chia sẻ vào lớp", "share-material:" + i, "small")}</td>
                    </tr>`,
                )
                .join("")}</tbody>
            </table>
          </div>`,
      ),
      "Slide, đề cương và bài tập dùng chung cho các lớp phụ trách",
      b("Tải lên", "upload-material", "primary", "upload"),
    );
  if (r === "grading")
    return shell(
      ctx,
      "Chấm bài nộp",
      card(
        "",
        `<div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bài nộp
                  </th>
                  <th>Người nộp
                  </th>
                  <th>Lớp
                  </th>
                  <th>Thời gian
                  </th>
                  <th>Trạng thái
                  </th>
                  <th>
                  </th>
                </tr>
              </thead>
              <tbody>
                ${[
                  ...pendingSubmissions,
                  ["Nhom1_UngDungBST.pdf", "Hồ Minh Khoa · Nhóm 1"],
                  ["Nhom5_DuyetCay.pdf", "Châu Thành Đạt · Nhóm 5"],
                ]
                  .map(
                    ([t, w], i) => `
                      <tr>
                        <td>
                          <div class="row">${icon("file")}<strong>${t}</strong>
                          </div>
                        </td>
                        <td>${w.split(" · ")[0]}</td>
                        <td>IT003.P12
                        </td>
                        <td>09:${String(10 + i * 2).padStart(2, "0")}</td>
                        <td>
                          ${
                            (ctx.state.graded || []).includes(i)
                              ? pill("Đã chấm", "green")
                              : pill("Chờ chấm", "amber")
                          }
                        </td>
                        <td>${b("Chấm", "grade:" + i, "small primary")}</td>
                      </tr>`,
                  )
                  .join("")}</tbody>
            </table>
          </div>`,
      ),
      "5 bài nộp chờ chấm · IT003.P12",
    );
  return shell(
    ctx,
    "Tin nhắn",
    card(
      "Tin nhắn lớp",
      `<p>IT003.P12 · ${teacherName(ctx)}</p>${link("Mở tin nhắn", "messages", "primary", "chat")}`,
    ),
  );
}

/* ---------- Tin nhắn lớp học (frame 49 sinh viên · 55 giảng viên) ---------- */
const roleKind = { "Giảng viên": "blue", "Sinh viên": "" };
const dmThread = (c) => [
  {
    name: c.title.split(" · ")[0],
    initial: c.code[0],
    color: c.color,
    role: c.title.split(" · ")[1] || "",
    time: "08:18",
    text: "Dạ thưa cô, em đã tổng hợp danh sách điểm danh buổi 11 và gửi bản nháp ạ.",
  },
  {
    name: "Giảng viên",
    initial: "H",
    color: "#10265a",
    role: "Giảng viên",
    time: "08:20",
    text: "Cô đã nhận, cảm ơn em. Cô xác nhận sau giờ học nhé.",
    teacher: true,
  },
];
export function messages(ctx) {
  const s = ctx.state,
    T = ctx.teacher;
  const list = T ? conversations.teacher : conversations.student;
  const all = list;
  const conv =
    all.find((c) => c.id === s.activeConversation) || all.find((c) => c.live);
  const filter = s.convFilter || "all";
  const read = s.readConversations || [];
  const unread = (c) => (read.includes(c.id) ? 0 : c.unread);
  const visible = (c) =>
    filter === "all" ||
    filter === "recent" ||
    (filter === "unread" && unread(c)) ||
    (filter === "pinned" && c.pinned);
  const item = (c) =>
    `<button class="conv ${c.id === conv.id ? "active" : ""}" data-action="conversation:${c.id}" ${
      visible(c) ? "" : "hidden"
    } ${c.id === conv.id ? 'aria-current="true"' : ""}><span
        class="conv-avatar" style="--avatar:${c.color}">${c.code}${
          unread(c) ? '<i class="dot"></i>' : ""
        }</span><span class="grow conv-text"><span
          class="row between"><strong>${esc(c.title)}</strong><time>${c.time}</time></span><span
          class="row between"><small>${c.from ? `<b>${c.from}:</b> ` : ""}${esc(
            c.preview,
          )}</small><span class="row conv-flags">${c.pinned ? icon("pin") : ""}${
            unread(c) ? `<em class="unread">${unread(c)}</em>` : ""
          }</span></span></span></button>`;
  const isDm = conv.id.startsWith("dm-");
  const thread = [
    ...(isDm ? dmThread(conv) : classThread),
    ...(s.threads?.[conv.id] || []),
  ];
  const own = (m) => (T ? !!m.teacher : !!m.own);
  const msg = (m) =>
    `
      <article class="dm ${own(m) ? "own" : ""}">
        ${own(m) ? "" : avatar({ initial: m.initial, color: m.color || "#475569" })}
        <div class="dm-body">
          <div class="dm-head">
            <strong>${esc(m.name)}</strong>${
              m.role ? pill(esc(m.role), roleKind[m.role] ?? "") : ""
            }<time>${m.time}</time>${
              m.pinned
                ? `<span class="pinned-tag">${icon("pin")}Đã ghim</span>`
                : ""
            }
          </div>
          <div class="dm-bubble">${esc(m.text)}</div>
        </div>
      </article>`;
  const code = conv.title.split(" · ")[0];
  const listCol = `<section class="card msg-list" aria-label="Danh sách hội thoại">
      <div class="row between">
        <h2>
          <span class="live-dot"></span>${T ? "Hộp thư giảng viên" : "Hội thoại lớp học"}
        </h2>
        ${pill(list.length + " lớp", "blue")}
      </div>
      <label class="search">
        ${icon("search")}<input name="conversation-search" placeholder="Tìm kiếm lớp học, tin nhắn…"
        aria-label="Tìm kiếm hội thoại">
      </label>
      <div class="segments wide scroll-x" role="tablist">${[
        ["all", "Tất cả"],
        ["unread", "Chưa đọc (" + all.filter(unread).length + ")"],
        ["pinned", "Đã ghim"],
        ["recent", "Gần đây"],
      ]
        .map(
          ([k, l]) =>
            `<button data-action="conv-filter:${k}" class="${
              filter === k ? "selected" : ""
            }" role="tab" aria-selected="${filter === k}">${l}</button>`,
        )
        .join("")}</div>
      <div class="conv-items">${list.map(item).join("")}</div>
    </section>`;
  const threadCol = `<section class="card msg-thread" aria-label="Hội thoại ${esc(conv.title)}">
      <header class="thread-head">
        <span class="conv-avatar" style="--avatar:${conv.color}">${conv.code}</span>
        <div class="grow">
          <div class="row">
            <strong class="ellipsis">${esc(conv.title)}</strong>${
              conv.live ? pill("LIVE", "live") : ""
            }
          </div>
          <small class="green-text">● ${isDm ? "Đang hoạt động" : "28 trực tuyến"}</small>
        </div>
        ${b("Tìm kiếm", "search-thread", "small", "search")}${b(
          isDm ? "Thông tin" : "Thông tin lớp",
          "toggle-info",
          "small " + (s.infoOpen !== false ? "active" : ""),
          "info",
          `aria-pressed="${s.infoOpen !== false}"`,
        )}
      </header>
      ${
        isDm
          ? ""
          : `
            <div class="pin-bar">
              ${icon("pin")}<b>Ghim:</b><span class="ellipsis">${esc(classThread[0].text)}</span>${
                T ? iconButton("Bỏ ghim", "unpin", "close", "ghost small") : ""
              }
            </div>`
      }
      <div class="thread-body" tabindex="0" aria-label="Tin nhắn">
        <div class="day-sep"><span>Hôm nay · Buổi 11</span>
        </div>${thread.map(msg).join("")}</div>
      <form class="composer" data-form="dm">
        ${
          T
            ? `
              <div class="templates scroll-x">
                <span>${icon("sparkle")}Mẫu tin nhanh:</span>${quickTemplates
                  .map(
                    (t, i) =>
                      `<button type="button" data-action="template:${i}">${icon(
                        i === 2 ? "calendar" : i === 1 ? "document" : "bell",
                      )}${t}</button>`,
                  )
                  .join("")}
              </div>`
            : ""
        }
        <div class="composer-tools">
          ${iconButton("Đính kèm tệp", "attach-file", "attach", "ghost small")}${iconButton(
            "Chèn biểu tượng cảm xúc",
            "emoji",
            "emoji",
            "ghost small",
          )}${iconButton(
            "Tùy chọn khác",
            "more-tools",
            "more",
            "ghost small",
          )}${iconButton(
            "Ghim tin nhắn",
            "pin-message",
            "pin",
            "ghost small",
          )}<small>Enter để gửi ·
            Shift + Enter để xuống dòng</small>
        </div>
        <div class="row composer-input">
          <textarea name="dm" rows="1" required maxlength="2000"
          placeholder="Nhắn tin tới ${isDm ? esc(conv.title.split(" · ")[0]) : "lớp " + code}…"
          aria-label="Nội dung tin nhắn">${esc(s.dmDraft || "")}</textarea><button
          class="btn primary" type="submit">${icon("send")}Gửi</button>
        </div>
      </form>
    </section>`;
  const infoCol =
    s.infoOpen === false
      ? ""
      : `<aside class="card msg-info" aria-label="Thông tin lớp học">
          <div class="row between">
            <h2>${icon("info")}Thông tin lớp học
            </h2>${iconButton("Đóng thông tin lớp", "toggle-info", "close", "ghost small")}</div>
          <div class="info-scroll">
            <div class="info-class">
              <strong class="blue-text">${isDm ? "IT003.P12" : code}</strong><b>Cấu trúc dữ liệu và
                giải thuật</b>
              <dl>
                <dt>Phòng học ảo:
                </dt>
                <dd>Phòng ảo B4.02
                </dd>
                <dt>Lịch học:
                </dt>
                <dd>Thứ Tư (07:30 - 11:30)
                </dd>
                <dt>Sĩ số:
                </dt>
                <dd>30 sinh viên
                </dd>
              </dl>
            </div>
            <p class="nav-section">Nội dung được ghim
            </p>
            <div class="pinned-note"><strong>${icon("pin")}Thông báo của giảng viên</strong>
              <p>${esc(classThread[0].text)}</p>
            </div>
            <p class="nav-section">Giảng viên phụ trách (Host)
            </p>
            <div class="info-person">
              ${avatar({ initial: "H", color: "#10265a" })}<span
              class="grow"><strong>${teacherName(ctx)}</strong><small>Giảng viên phụ trách
                  môn</small></span><i class="online"></i>
            </div>
            <p class="nav-section">Tài liệu đã chia sẻ (${sharedFiles.length})
            </p>
            ${sharedFiles
              .map(
                ([n, size]) => `<a class="info-file" href="#/${
                  T ? "materials" : "messages"
                }">${icon("file")}<span
                    class="grow ellipsis">${n}</span><small>${size}</small></a>`,
              )
              .join("")}
          </div>
        </aside>`;
  return shell(
    ctx,
    "Tin nhắn lớp học",
    `
      <div class="messages-grid ${s.infoOpen === false ? "no-info" : ""}">
        ${listCol}${threadCol}${infoCol}
      </div>`,
    T
      ? "Kênh trao đổi với 3 lớp phụ trách (IT003.P11, IT003.P12, IT003.P13)"
      : "IT003.P12 · Cấu trúc dữ liệu và giải thuật · Kênh trao đổi chính thức",
  );
}

/* ---------- Slide & bảng ---------- */
const tree = () =>
  `<div class="bst-tree">${[
    [50, 50, 0],
    [30, 25, 55],
    [70, 75, 55],
    [20, 10, 110],
    [40, 40, 110],
    [60, 62, 110],
    [80, 90, 110],
  ]
    .map(
      ([v, x, y]) =>
        `<span class="tree-node" style="left:${x}%;top:${y}px">${v}</span>`,
    )
    .join("")}${[
    [50, 28, -43],
    [50, 28, 43],
    [25, 83, -35],
    [25, 83, 35],
    [75, 83, -35],
    [75, 83, 35],
  ]
    .map(
      ([x, y, a]) =>
        `<i class="tree-edge" style="left:${x}%;top:${y}px;width:55px;transform:rotate(${
          90 - a
        }deg)"></i>`,
    )
    .join("")}</div>`;
export function bstSlide() {
  return `<div class="board-slide">
      <div class="slide-top">UIT · IT003 <span style="float:right">BÀI 5 / 7</span>
      </div>
      <h2>Cây nhị phân tìm kiếm (BST)
      </h2><small>Binary Search Tree · quy tắc thao tác cơ bản</small>
      <div class="slide-layout">
        <ul>
          <li>Mọi nút: trái &lt; gốc &lt; phải
          </li>
          <li>Tìm kiếm, chèn, xóa: O(h)
          </li>
          <li>Cây cân bằng: h = O(log n)
          </li>
          <li>Duyệt trung thứ tự (LNR) → dãy tăng dần
          </li>
        </ul>${tree()}</div>
    </div>`;
}
function lectureSlide(sl) {
  return `<article class="lecture-slide" aria-label="Slide ${sl.index}: ${esc(sl.title)}">
      <header>
        <h2>${esc(sl.title)}</h2>
        <div class="row between">
          <small>Học phần IT003 · Cấu trúc dữ liệu & Giải thuật</small><small>Slide
            ${sl.index}/15</small>
        </div>
      </header>
      <div class="lecture-body">
        <ul>
          <li>
            <b>Định nghĩa BST:</b> Mọi nút thỏa mãn: Khóa cây con trái &lt; Khóa nút gốc &lt; Khóa
            cây con phải.
          </li>
          <li>
            <b>Các phép duyệt:</b> Tiền thứ tự (NLR), Trung thứ tự (LNR – dãy tăng dần), Hậu thứ tự
            (LRN).
          </li>
          <li>
            <b>Giải thuật Chèn (Insert) Node:</b> Rẽ nhánh đệ quy và cấp phát nút lá mới khi gặp
            nullptr.
          </li>
          <li>
            <b>Giải thuật Tìm kiếm (Searching Algorithm):</b> So sánh khóa và loại trừ một nửa nhánh
            cây.
          </li>
        </ul>${
          sl.index === 7
            ? `<div class="code-panel"><span class="code-tag">Code C++</span>
                <pre tabindex="0"
                aria-label="Mã C++ chèn và tìm kiếm trên BST">${esc(insertCode)}</pre>
              </div>`
            : `<div class="slide-visual">${tree()}</div>`
        }</div>
    </article>`;
}

/* ---------- Giao diện trình chiếu giảng viên (frame 16) ---------- */
export function studentSlides(ctx) {
  const s = ctx.state;
  const slide = slides[s.studentSlideIndex - 1] || slides[6];
  const locked = s.studentSlideFollow;
  const index = slide.index;
  const back = s.studentSlideReturn;
  return `<main class="student-slides">  
      <header class="studio-header">
        ${logoMark()}<div class="grow">
          <h1>${classTitle(ctx)}</h1>
          <p>${description} · ${teacherName(ctx)}</p>
        </div>   
        <div class="slide-status row wrap">${pill("Slide " + index + " / " + slides.length)}
          ${b(
            locked ? "Theo giảng viên (Đồng bộ)" : "Xem slide độc lập",
            "student-slide-follow",
            "small " + (locked ? "active" : "ghost"),
            "sync",
            `aria-pressed="${locked}"`,
          )}
        </div>
        ${s.recording ? '<span class="chip rec">● REC</span>' : ""}
        ${link("IT003.P12 · Quay lại lớp", back, "ghost small", "back")}  
      </header>  
      <div class="student-slide-workspace">   
        <section class="student-slide-stage" aria-label="Nội dung trình chiếu">
          <div class="student-slide-paper" style="--slide-scale:${s.studentSlideZoom / 100}">     
            <div class="student-slide-course row between">
              <span>UIT · ĐHQG-HCM &nbsp; | &nbsp; IT003 · Cấu trúc dữ liệu & Giải
                thuật</span><span>Slide ${index} / ${slides.length}</span>
            </div>
            ${
              index === 7
                ? `
                  <article class="lecture-slide student-insert-slide"
                  aria-label="Giải thuật chèn nút vào BST">      
                    <header>
                      <p>Chương 6 · Cây nhị phân tìm kiếm (Binary Search Tree)
                      </p>
                      <h2>${esc(slide.title)}</h2>
                      <small>Cây (Tree) · Cây nhị phân tìm kiếm (BST) · Tìm kiếm (Searching
                        Algorithm)</small>
                    </header>      
                    <div class="lecture-body">       
                      <div class="student-slide-notes">
                        <ol>        
                          <li>
                            <b>Định nghĩa BST:</b> Khóa cây con trái &lt; Khóa nút gốc &lt; Khóa cây
                            con phải.
                          </li>        
                          <li>
                            <b>Các phép duyệt:</b> Tiền thứ tự (NLR), Trung thứ tự (LNR), Hậu thứ tự
                            (LRN).
                          </li>        
                          <li>
                            <b>Giải thuật chèn:</b> Rẽ nhánh đệ quy và cấp phát nút lá mới khi gặp
                            nullptr.
                          </li>        
                          <li>
                            <b>Giải thuật tìm kiếm:</b> So sánh khóa và loại trừ một nửa nhánh cây.
                          </li>       
                        </ol>
                        <div class="student-slide-trace">
                          <b>Truy vết và độ phức tạp thời gian</b><code>insert(40): 50 → 30 → 40 ·
                            Trung bình O(log n) · Xấu nhất O(n)</code>
                        </div>
                      </div>       
                      <div class="student-slide-examples">        
                        <div class="student-slide-tree">
                          <strong>Minh họa trực quan · Chèn nút 40 vào cây BST</strong>${tree()}
                        </div>        
                        <div class="code-panel">
                          <span class="code-tag">C++17</span><small>● bst_insert.cpp · Đệ quy chèn
                            nút BST</small>
                          <pre tabindex="0"
                          aria-label="Mã C++ chèn nút vào BST">${esc(insertCode.split("\n\n")[0])}</pre>
                        </div>       
                      </div>      
                    </div>     
                  </article>`
                : lectureSlide(slide)
            }     
            <div class="student-slide-credit row between">
              <span>Trường Đại học Công nghệ Thông tin · ĐHQG-HCM</span><span>${teacherName(ctx)} · Lớp
                IT003.P12</span>
            </div>    
          </div>   
        </section>   
        <nav class="student-slide-navigation row wrap" aria-label="Điều hướng slide">
          ${b(
            "Trước",
            "student-slide:prev",
            "small",
            "back",
            locked || index === 1 ? "disabled" : "",
          )}
          ${pill("Slide " + index + " / " + slides.length + " · " + esc(slide.title))}
          ${b(
            "Tiếp",
            "student-slide:next",
            "small",
            "arrow",
            locked || index === slides.length ? "disabled" : "",
          )}
          <small class="muted">← / → để chuyển slide</small>   
        </nav>
        <nav class="thumbs student-slide-thumbs" aria-label="Danh sách slide" ${
          s.studentSlideThumbs ? "" : "hidden"
        }>
          ${slides
            .map(
              (item) => `<button type="button" class="thumb ${
                item.index === index ? "active" : ""
              }" data-action="student-slide:${item.index}" ${
                item.index === index ? 'aria-current="true"' : ""
              } ${locked ? "disabled" : ""}>
                  <b>UIT · ${item.index}</b><span>${esc(item.title)}</span><i></i><i></i>
                </button>`,
            )
            .join("")}   
        </nav>  
      </div>  
      <footer class="student-slide-footer">   
        <div class="row">
          ${iconButton(
            s.micro ? "Tắt micro" : "Bật micro",
            "toggle-mic",
            s.micro ? "micOn" : "mic",
            s.micro ? "active" : "",
            `aria-pressed="${s.micro}"`,
          )}
          ${iconButton(
            s.handRaised ? "Hạ tay" : "Giơ tay",
            "raise-hand",
            "hand",
            s.handRaised ? "active" : "",
            `aria-pressed="${s.handRaised}"`,
          )}
        </div>   
        <div class="row wrap">
          ${iconButton(
            "Thu nhỏ slide",
            "student-slide-zoom:-10",
            "zoomOut",
            "ghost small",
            s.studentSlideZoom === 80 ? "disabled" : "",
          )}
          ${pill(s.studentSlideZoom + "%")}
          ${iconButton(
            "Phóng to slide",
            "student-slide-zoom:10",
            "zoomIn",
            "ghost small",
            s.studentSlideZoom === 150 ? "disabled" : "",
          )}
          ${b(
            "100%",
            "student-slide-zoom:reset",
            "ghost small",
            "reset",
            'aria-label="Đặt lại thu phóng"',
          )}
          ${iconButton(
            "Hiện hoặc ẩn danh sách slide",
            "student-slide-thumbs",
            "panel",
            "ghost small",
            `aria-pressed="${s.studentSlideThumbs}"`,
          )}
        </div>
        ${link("IT003.P12 · Quay lại lớp", back, "ghost small", "back")}  
      </footer> 
    </main>`;
}

export function presenter(ctx) {
  const s = ctx.state;
  const i = Math.min(15, Math.max(1, s.slideIndex || 7));
  const sl = slides[i - 1];
  const tab = s.presenterTab || "slide";
  const sharing = !!s.screenStream;
  const panelTabs = [
    ["slide", "Slide riêng", "share"],
    ["board", "Bảng 3D", "board"],
    ["monitor", "Giám sát", "chart"],
    ["mixed", "Kết hợp", "cube"],
  ];
  const queue = ["23520138", "23520101", "23520508"];
  const notes = `
    <div class="lecture-note">
      <strong>Ghi chú bài giảng (Slide ${i})</strong><textarea name="teacher-notes"
      aria-label="Ghi chú bài giảng slide ${i}">${esc(s.teacherNotes)}</textarea>
    </div>
    <div class="tip"><strong>💡 Gợi ý sư phạm:</strong>
      <p>
        Nhấn mạnh đặc tính cây con trái &lt; gốc &lt; cây con phải. Dành 3 phút cho sinh viên tự
        chạy tay ví dụ hàm Insert.
      </p>
    </div>`;
  const slideNav = `
    <div class="mini-nav">
      ${b("Trước", "slide:prev", "ghost small", "back", i === 1 ? "disabled" : "")}<strong>Slide
        ${i} / 15</strong>${b(
          "Tiếp",
          "slide:next",
          "ghost small",
          "arrow",
          i === 15 ? "disabled" : "",
        )}
    </div>
    <div class="sync-row">
      <div class="grow">
        <strong>Đồng bộ camera sinh viên</strong><small>Chuyển góc nhìn khi lật slide</small>
      </div>${toggle("follow-room", s.follow, "Đồng bộ camera sinh viên")}</div>`;
  const monitorView = `<div class="grid2 compact-stats">
      <div class="mini-stat"><small>Chú ý trung bình</small><strong class="green-text">88%</strong>
      </div>
      <div class="mini-stat"><small>Đang giơ tay</small><strong class="amber-text">3</strong>
      </div>
    </div>
    <h3 class="room-section-title">Hàng chờ phát biểu
    </h3>${queue
      .map((id, n) => {
        const st = studentById(id);
        return `
          <div class="person-row">
            <small>#${n + 1}</small>${avatar(st, "small")}
            <div class="grow">
              <strong>${esc(st.name)}</strong><small>Chờ ${3 - n} phút</small>
            </div>${b("Mời", "invite:" + id, "primary small", "micOn")}</div>`;
      })
      .join("")}`;
  const boardView = `
    <div class="board-thumb">
      <img src="${asset("board-scene.jpeg")}" alt="Bảng trong lớp 3D"><span>${
        sharing ? "Nội dung chia sẻ" : "Slide " + i
      }</span>
    </div>
    ${b("Mời cả lớp xem bảng", "invite-board", "primary wide", "eye")}${link(
      "Mở Board Focus 3D",
      "board",
      "wide",
      "board",
    )}`;
  const panel =
    tab === "slide"
      ? `<div class="row between">
          <h3>Slide riêng & Ghi chú
          </h3>${pill("Slide " + i + "/15", "blue")}</div>${slideNav}${notes}`
      : tab === "board"
        ? boardView
        : tab === "monitor"
          ? monitorView
          : `${slideNav}${boardView}${monitorView}`;
  return `
    <main class="presenter ${s.hideThumbs ? "no-thumbs" : ""} ${
      s.presenterPanel === false ? "no-side" : ""
    }">
      <header class="pres-top">
        <div class="pres-class">
          ${logoMark()}
          <div class="grow">
            <strong class="ellipsis">${classTitle(ctx)}</strong><small
            class="ellipsis">${description} · Giảng viên: Cô Ngọc Hân</small>
          </div>
        </div>
        <div class="pres-status" aria-label="Trạng thái phiên">
          ${pill("LIVE · 00:42:18", "live")}<span class="chip">${icon("people")}28 sinh
            viên</span><span class="chip ${s.follow ? "ok" : ""}">● Đồng bộ: ${
              s.follow ? "BẬT" : "TẮT"
            }</span><button class="chip rec ${
              s.recording ? "on" : ""
            }" data-action="toggle-record" aria-pressed="${!!s.recording}">${icon(
              "record",
            )}${s.recording ? "REC Đang ghi" : "Bắt đầu REC"}</button><span
          class="chip ok">42 ms · Ổn định</span>
        </div>
        <div class="pres-nav">
          ${link("IT003.P12 · Quay lại lớp", "controls", "ghost small", "back")}${iconButton(
            s.presenterPanel === false
              ? "Hiện bảng ghi chú"
              : "Ẩn bảng ghi chú",
            "toggle-presenter-panel",
            "panel",
            "ghost small",
            `aria-pressed="${s.presenterPanel !== false}"`,
          )}
        </div>
      </header>
      ${
        s.presentRequest === "pending"
          ? `
            <section class="pres-request" role="status">
              <span class="req-icon">${icon("share")}</span>
              <div class="grow">
                <div class="row wrap">
                  ${pill("Yêu cầu trình chiếu mới", "amber")}<strong>Phan Thu Hà
                    (23520619)</strong>${pill("Nhom1_BaoCao_BST.pdf", "blue")}<small>08:12</small>
                </div>
                <p>“Nhóm 1 xin phép cô được trình bày giải thuật tìm kiếm trên cây BST ạ.”
                </p>
              </div>
              ${b("Phê duyệt (Approve)", "approve-present", "teal", "check")}${b(
                "Từ chối",
                "reject-present",
                "ghost",
                "close",
              )}
            </section>`
          : ""
      }
      <section class="pres-stage" aria-label="Nội dung đang trình chiếu">
        <div class="stage-source" role="radiogroup" aria-label="Nguồn trình chiếu">${[
          ["slide", "Slide bài giảng", "board"],
          [
            "screen",
            sharing ? "Đang chia sẻ · Dừng" : "Màn hình / cửa sổ / ứng dụng",
            "share",
          ],
        ]
          .map(
            ([k, l, ic]) =>
              `<button type="button" data-action="present-source:${k}" class="${
                (sharing ? "screen" : "slide") === k ? "selected" : ""
              }" role="radio"
                aria-checked="${(sharing ? "screen" : "slide") === k}">${icon(ic)}${l}</button>`,
          )
          .join("")}</div>
        <div class="stage-frame">
          ${
            sharing
              ? '<video id="shared-screen" autoplay playsinline muted aria-label="Nội dung chia sẻ từ thiết bị này"></video>'
              : lectureSlide(sl)
          }
        </div>
        <div class="stage-nav">
          ${b(
            "Trước",
            "slide:prev",
            "ghost small",
            "back",
            i === 1 || sharing ? "disabled" : "",
          )}<span
          class="stage-current">${
            sharing
              ? "Đang chia sẻ màn hình (xem trước trên thiết bị này)"
              : `Slide ${i} / 15: ${esc(sl.title)}`
          }</span>${b(
            "Tiếp",
            "slide:next",
            "ghost small",
            "arrow",
            i === 15 || sharing ? "disabled" : "",
          )}<span
          class="sep"></span>${b(
            s.hideThumbs ? "Hiện thumbnails" : "Ẩn thumbnails",
            "toggle-thumbs",
            "ghost small",
            "grid",
          )}<small
          class="muted hide-sm">Phím tắt: ← lùi slide · → tiến slide</small>
        </div>
      </section>
      ${
        s.hideThumbs
          ? ""
          : `
            <nav class="thumbs" aria-label="Danh sách slide">
              ${slides
                .map(
                  (x) =>
                    `<button class="thumb ${
                      x.index === i ? "active" : ""
                    }" data-action="slide:${x.index}" ${
                      x.index === i ? 'aria-current="true"' : ""
                    }><b>Slide ${x.index}</b><span>${esc(
                      x.title,
                    )}</span><i></i><i></i></button>`,
                )
                .join("")}
            </nav>`
      }${
        s.presenterPanel === false
          ? ""
          : `
            <aside class="pres-side" aria-label="Bảng điều khiển trình chiếu">
              <nav class="pres-tabs" role="tablist">
                ${panelTabs
                  .map(
                    ([k, l, ic]) =>
                      `<button data-action="presenter-tab:${k}" class="${
                        tab === k ? "active" : ""
                      }" role="tab" aria-selected="${tab === k}">${icon(
                        ic,
                      )}<span>${l}</span></button>`,
                  )
                  .join("")}
              </nav>
              <div class="pres-panel">${panel}</div>
            </aside>`
      }<footer class="pres-bar" aria-label="Điều khiển trình chiếu">
        <div class="row">
          ${iconButton(
            s.micro ? "Tắt micro" : "Bật micro",
            "toggle-mic",
            s.micro ? "micOn" : "mic",
            s.micro ? "active" : "",
            `aria-pressed="${!!s.micro}"`,
          )}${iconButton(
            s.camOn ? "Tắt camera" : "Bật camera",
            "toggle-cam",
            s.camOn ? "camera" : "cameraOff",
            s.camOn ? "active" : "",
            `aria-pressed="${!!s.camOn}"`,
          )}${iconButton(
            sharing
              ? "Dừng chia sẻ màn hình"
              : "Chia sẻ màn hình, cửa sổ hoặc ứng dụng",
            "share-screen",
            "share",
            sharing ? "amber" : "",
            `aria-pressed="${sharing}"`,
          )}
        </div>
        <div class="row">
          <span class="bar-sep"></span>${iconButton(
            "Giám sát sinh viên",
            "presenter-tab:monitor",
            "members",
          )}${iconButton(
            "Chat lớp",
            "open-class-chat",
            "bubble",
          )}<a class="btn icon-only"
          href="#/whiteboard" aria-label="Bút & bảng trắng" title="Bút & bảng trắng">${icon(
            "pen",
          )}</a>${iconButton("Hàng chờ giơ tay", "presenter-tab:monitor", "hand")}<span
          class="bar-sep"></span>${b("Thông báo", "broadcast", "ghost", "announcement")}${b(
            "Phát Quiz",
            "launch-quiz",
            "ghost",
            "quiz",
          )}${link("Chia nhóm", "groups-setup", "ghost", "group")}
        </div>
        <div class="row">
          ${link("IT003.P12 · Quay lại lớp", "controls", "ghost", "back")}${b(
            "Tạm rời",
            "leave-room",
            "ghost",
            "exit",
          )}${b("Kết thúc", "end-session", "danger", "more")}
        </div>
      </footer>
    </main>`;
}

export function chatMessages(messages) {
  return messages
    .map((m, i) =>
      m.event
        ? `<div class="event-line"><span>${esc(m.text)}</span>
          </div>`
        : `
          <article class="message ${m.own ? "own" : ""}">
            ${
              m.own
                ? ""
                : avatar({
                    initial: m.initial,
                    color: ["#123074", "#2f6bff", "#18bfa7"][i % 3],
                  })
            }
            <div>
              <div class="message-head">
                <strong>${esc(m.name)}</strong>${
                  m.role ? `<span class="role">${esc(m.role)}</span>` : ""
                }<time>${m.time}</time>
              </div>
              <div class="message-bubble">${esc(m.text)}</div>
            </div>
          </article>`,
    )
    .join("");
}

/* ---------- Phòng học 3D ---------- */
const statusTag = (i) => {
  const k = ["listen", "note", "listen", "hand", "listen", "note"][i % 6];
  return `<span class="status-tag ${k === "note" ? "note" : k === "hand" ? "hand" : ""}">${
    k === "note" ? "✎ Ghi chép" : k === "hand" ? "✋ Giơ tay" : "◉ Đang nghe"
  }</span>`;
};
function peoplePanel(ctx) {
  const T = ctx.teacher;
  const queue = ["23520138", "23520619", "23520508"].filter(
    (id) => id !== "23520619" || ctx.state.handRaised || T,
  );
  const mine = ctx.state.handRaised && !T;
  return `${
    mine
      ? `<div class="queue-card">
          <div class="row">
            ${avatar(my())}
            <div class="grow">
              <strong style="font-size:12px">Bạn đang giơ tay</strong>
              <p class="muted" style="font-size:10px">
                Vị trí #${queue.indexOf("23520619") + 1} trong hàng chờ · giảng viên sẽ mời bạn
              </p>
            </div>${b("Hạ tay", "raise-hand", "small")}</div>
        </div>`
      : ""
  }
    <h3 class="room-section-title">
      Hàng chờ phát biểu${T ? ` (${queue.length} sinh viên)` : ""}
    </h3>
    ${queue
      .map((id, i) => {
        const s = studentById(id);
        return `
          <div class="person-row">
            <small class="queue-no">#${i + 1}</small>${avatar(s, "small")}<strong class="grow">${
              s.id === "23520619" && !T
                ? "Bạn (Thu Hà)"
                : esc(T ? s.name : s.short)
            }</strong>${
              T
                ? b("Mời", "invite:" + s.id, "primary small", "micOn")
                : `<span
                  class="status-tag hand">✋ ${i === 2 ? "Hỏi" : "Giơ tay"}</span>`
            }
          </div>`;
      })
      .join("")}${
      T
        ? ""
        : `<h3 class="room-section-title">Biểu cảm nhanh
          </h3>
          <div class="reaction-list">
            ${["👍 Hiểu rồi", "🤔 Chưa rõ", "🐢 Chậm lại", "🔁 Nhắc lại", "👏"]
              .map(
                (v) => `<button
                  data-action="reaction:${v}">${v}</button>`,
              )
              .join("")}
          </div>`
    }
    <h3 class="room-section-title">
      Cả lớp${T ? " (28/30)" : ""}
    </h3>
    ${students
      .slice(0, T ? 28 : 12)
      .map(
        (s, i) =>
          `
            <div class="person-row">
              ${avatar(s, "small")}
              <div class="grow">
                <strong>${esc(s.short)}</strong><small>${s.id}</small>
              </div>${statusTag(i)}</div>`,
      )
      .join("")}`;
}

function groupPanel(ctx) {
  const g =
    ctx.state.groups.find((g) => g.id === ctx.state.currentGroup) ||
    ctx.state.groups[0];
  const tags = [
    ["Đang nói", "speak"],
    ["Thảo luận", "talk"],
    ["Ghi chép", "note"],
    ["Đang nghe", ""],
    ["Giơ tay", "hand"],
  ];
  return `
    <h3 class="room-section-title">
      Thành viên · đang nói: ${esc(studentById(g.members[0]).short)}
    </h3>
    ${g.members
      .map((id, i) => {
        const s = studentById(id);
        const [t, k] = tags[i % 5];
        return `
          <div class="member-row ${k === "speak" ? "speaking" : k === "hand" ? "raised" : ""}">
            ${avatar(s)}
            <div class="grow">
              <strong>${esc(s.short)}</strong>
            </div><span class="status-tag ${k}">${t}</span>
          </div>`;
      })
      .join("")}<h3 class="room-section-title">Ghi chú chung
    </h3>
    <textarea class="note-input" name="group-notes"
    aria-label="Ghi chú chung">${esc(ctx.state.groupNotes)}</textarea>
    <h3 class="room-section-title">Điều phối nhóm
    </h3>
    <div class="row wrap">
      ${b("Mời nói", "invite:group", "small", "micOn")}${b("Ghim", "pin-group", "small", "pin")}${b(
        "Giao việc",
        "assign-task",
        "small",
        "members",
      )}
    </div>`;
}

const taskStatus = [
  ["todo", "Cần làm"],
  ["doing", "Đang làm"],
  ["done", "Xong"],
];
function tasksPanel(ctx) {
  const s = ctx.state;
  const g = s.groups.find((g) => g.id === s.currentGroup) || s.groups[0];
  const done = s.tasks.filter((t) => t.status === "done").length,
    total = s.tasks.length,
    pct = total ? Math.round((done / total) * 100) : 0;
  const f = s.taskFilter || "all";
  const count = (k) =>
    k === "all" ? total : s.tasks.filter((t) => t.status === k).length;
  const owners = g.members.map((id) => studentById(id).short.split(" ").at(-1));
  const draft = s.taskDraft || {};
  return `<section class="task-progress">
      <div class="row between">
        <strong>Tiến độ nhiệm vụ nhóm</strong>${pill(
          `${done}/${total} hoàn thành (${pct}%)`,
          "green",
        )}
      </div>
      <div class="progress teal"><i style="width:${pct}%"></i>
      </div>
      <div class="row between">
        <small>Hạn nộp: <b>09:30</b></small><small class="amber-text">◷ Còn ${ctx.timer}</small>
      </div>
    </section>
    <div class="row task-toolbar">
      <div class="segments dark grow" role="tablist" aria-label="Lọc nhiệm vụ">
        ${[["all", "Tất cả"], ...taskStatus]
          .map(
            ([k, l]) => `<button type="button"
              data-action="task-filter:${k}" class="${
                f === k ? "selected" : ""
              }" role="tab" aria-selected="${f === k}">${l} (${count(k)})</button>`,
          )
          .join("")}
      </div>
      ${b(
        "Thêm",
        "toggle-task-form",
        "primary small",
        "plus",
        `aria-expanded="${!!s.taskFormOpen}"`,
      )}
    </div>
    ${
      s.taskFormOpen
        ? `
          <form class="task-form" data-form="task">
            <label class="field">
              <span>Tên nhiệm vụ</span><input name="task-title" required maxlength="200" value="${esc(
                draft.title || "",
              )}" placeholder="VD: Viết hàm xóa nút lá">
            </label>
            <div class="row">
              <label class="field grow">
                <span>Giao cho</span>
                <select name="task-owner">
                  ${owners
                    .map(
                      (o) => `
                        <option ${draft.owner === o ? "selected" : ""}>
                          ${esc(o)}
                        </option>`,
                    )
                    .join("")}
                </select>
              </label>
              <label class="field grow">
                <span>Loại</span>
                <select name="task-tag">
                  ${["Code", "Slide", "Sơ đồ", "Nghiên cứu"]
                    .map(
                      (t) => `
                        <option ${draft.tag === t ? "selected" : ""}>
                          ${t}
                        </option>`,
                    )
                    .join("")}
                </select>
              </label>
            </div>
            <p class="form-error" role="alert">
            </p>
            <div class="row">
              ${b("Hủy", "toggle-task-form", "small ghost")}<button class="btn primary small"
              type="submit">Lưu nhiệm vụ</button>
            </div>
          </form>`
        : ""
    }<div class="task-list">${
      s.tasks
        .filter((t) => f === "all" || t.status === f)
        .map(
          (t) =>
            `<article class="task-item">
                <div class="row between">
                  ${pill(
                    esc(t.tag),
                    t.tag === "Slide"
                      ? "amber"
                      : t.tag === "Code"
                        ? "blue"
                        : "purple",
                  )}<span
                  class="row task-owner">${avatar(
                    { initial: t.owner[0], color: "#2f6bff" },
                    "small",
                  )}${esc(t.owner)}</span>
                </div>
                <h4>${esc(t.title)}</h4>
                <div class="row between">
                  <small class="muted">${
                    t.time ||
                    "09:" + String(10 + ((t.id * 5) % 40)).padStart(2, "0")
                  }</small>
                  <select class="task-state ${t.status}" data-task-status="${t.id}"
                  aria-label="Trạng thái: ${esc(t.title)}">
                    ${taskStatus
                      .map(
                        ([v, l]) => `
                          <option value="${v}" ${v === t.status ? "selected" : ""}>
                            ${l === "Xong" ? "Hoàn thành" : l}
                          </option>`,
                      )
                      .join("")}
                  </select>
                </div>
              </article>`,
        )
        .join("") ||
      '<p class="muted empty-note">Không có nhiệm vụ trong mục này.</p>'
    }</div>
    <div class="panel-footer row between">
      <small class="muted">Nhóm ${g.id} · ${g.members.length} thành viên</small>${b(
        "Đi tới nộp bài",
        "panel:files",
        "small",
        "upload",
      )}
    </div>`;
}

function filesPanel(ctx) {
  const s = ctx.state;
  const g = s.groups.find((g) => g.id === s.currentGroup) || s.groups[0];
  const canSubmit = !ctx.teacher;
  const sel = s.files.filter((f) => f.selected).length;
  const status = s.submitted
    ? pill("Đã nộp bài nhóm", "green")
    : s.submitting
      ? pill("Đang gửi…", "blue")
      : pill("Chờ nộp bài nhóm", "amber");
  return `<form data-form="submission" class="submission-panel">
      <section class="submit-status">
        ${status}
        <div>
          <strong>Hạn nộp: 09:30</strong> <small>(còn ${ctx.timer})</small>
          <p>
            Một thành viên bất kỳ nộp thay cả nhóm; cả nhóm cùng thấy kết quả. Quyền nộp được kiểm
            tra tại máy chủ theo danh sách nhóm.
          </p>
        </div>
      </section>
      <label class="file-drop dark">
        ${icon("upload")}<strong>Kéo thả tệp hoặc chọn từ máy</strong><small>PDF, PPTX, ZIP, CPP,
          PNG · Tối đa 25 MB</small><input type="file" id="submission-upload"
        accept=".pdf,.pptx,.zip,.cpp,.png" multiple aria-label="Chọn tệp nộp bài" ${
          s.submitted || s.submitting ? "disabled" : ""
        }>
      </label>
      ${
        s.uploadErrors?.length
          ? `
            <div class="inline-error" role="alert">
              ${s.uploadErrors
                .map(
                  (e) => `
                    <p>
                      △ ${esc(e)}
                    </p>`,
                )
                .join("")}
            </div>`
          : ""
      }
      <div class="row between">
        <h3 class="room-section-title">Tài liệu đính kèm (${s.files.length} tệp)
        </h3><small class="muted">Đã chọn ${sel}/${s.files.length}</small>
      </div>
      <div class="attach-list">
        ${
          s.files
            .map(
              (f, i) => `
                <label class="attach-row">
                  <input type="checkbox" name="file${i}" ${f.selected ? "checked" : ""} ${
                    s.submitted ? "disabled" : ""
                  }>${icon("file")}<span class="grow"><strong>${esc(
                    f.name,
                  )}</strong><small>${esc(f.size)} · ${esc(f.owner)} ·
                      ${f.time}</small></span>${
                        s.submitted
                          ? ""
                          : iconButton(
                              "Xóa " + f.name,
                              "delete-file:" + i,
                              "close",
                              "ghost small",
                            )
                      }
                </label>`,
            )
            .join("") || '<p class="muted empty-note">Chưa có tệp đính kèm.</p>'
        }
      </div>
      <label class="field">
        <span>Ghi chú gửi giảng viên</span><textarea name="notes" class="note-input"
        ${s.submitted ? "readonly" : ""}>${esc(s.submissionNote)}</textarea>
      </label>
      <p class="form-error" role="alert">
      </p>
      ${
        s.submitted
          ? `
            <div class="notice success" role="status">
              ✓ Đã nộp ${sel} tệp lúc ${s.submittedAt || "—"}. Giảng viên sẽ nhận thông báo.
              <small>(Demo: chưa tải tệp lên máy chủ.)</small>
            </div>`
          : ""
      }
      <div class="panel-footer">
        <button class="btn primary wide" type="submit" ${
          !canSubmit || s.submitted || s.submitting ? "disabled" : ""
        }>${
          s.submitting
            ? '<span class="spinner small"></span>Đang gửi bài…'
            : icon("upload") +
              (s.submitted ? "Đã nộp bài nhóm" : `Nộp bài Nhóm ${g.id}`)
        }</button><small
        class="muted">${
          canSubmit
            ? `Bạn nộp với tư cách thành viên Nhóm ${g.id}. Lần nộp sau sẽ thay bản trước nếu còn hạn.`
            : "Giảng viên chỉ xem bài nộp, không nộp thay nhóm."
        }</small>
      </div>
    </form>`;
}

function teacherPanel(ctx) {
  const s = ctx.state;
  const tools = [
    ["mute-all", "mic", "Tắt micro tất cả"],
    ["link:presenting", "board", "Trình chiếu"],
    ["invite-board", "eye", "Mời xem bảng"],
    ["launch-quiz", "quiz", "Phát quiz"],
    ["broadcast", "announcement", "Thông báo"],
    ["lock-chat", "lock", s.chatLocked ? "Mở khóa chat" : "Khóa chat"],
    ["praise", "star", "Khen ngợi"],
    [
      "share-screen",
      "share",
      s.screenStream ? "Dừng chia sẻ" : "Chia sẻ màn hình",
    ],
    ["link:attendance", "attendance", "Điểm danh"],
  ];
  return `
    <div class="control-grid">
      ${tools
        .map(([a, i, t]) =>
          a.startsWith("link:")
            ? link(t, a.slice(5), "", i)
            : b(
                t,
                a,
                (a === "lock-chat" && s.chatLocked) ||
                  (a === "share-screen" && s.screenStream)
                  ? "active"
                  : "",
                i,
              ),
        )
        .join("")}
    </div>
    ${link("Group Meeting · Chia nhóm thảo luận", "groups-setup", "teal wide", "group")}
    <div class="row between">
      <h3 class="room-section-title">Hàng chờ giơ tay (3 sinh viên)
      </h3>${pill("3 chờ", "amber")}</div>${["23520138", "23520101", "23520508"]
        .map((id, n) => {
          const st = studentById(id);
          return `
            <div class="queue-row">
              <small class="queue-no">#${n + 1}</small>${avatar(st, "small")}
              <div class="grow">
                <strong>${esc(st.name)}</strong><small>Chờ ${["2 phút", "1 phút", "30 giây"][n]}
                  trước</small>
              </div>
              ${b("Mời", "invite:" + id, "primary small", "micOn")}${iconButton(
                "Tùy chọn cho " + st.name,
                "queue-more:" + id,
                "more",
                "ghost small",
              )}
            </div>`;
        })
        .join("")}<h3 class="room-section-title">Phiên học
    </h3>
    <div class="session-row">
      <div class="grow">
        <strong>Tự động ghi hình</strong><small>${
          s.recording ? "Đang ghi · REC 00:42:18" : "Chưa ghi hình"
        }</small>
      </div>
      ${b(
        s.recording ? "Dừng REC" : "Bắt đầu REC",
        "toggle-record",
        s.recording ? "danger small" : "small",
        "record",
      )}
    </div>
    ${b("Kết thúc buổi học", "end-session", "danger wide", "exit")}`;
}

export function room(ctx) {
  const r = ctx.route,
    s = ctx.state;
  const group =
    [
      "group-room",
      "group-presenting",
      "group-chat",
      "tasks",
      "submission",
    ].includes(r) ||
    (s.inGroup &&
      ["forbidden", "disconnected", "reconnecting", "webgl-error"].includes(r));
  const T = ctx.teacher && !group;
  const camera = s.camera;
  const hasPanel =
    s.panelOpen !== false &&
    (!["fpp", "board"].includes(camera) || s.panelForced);
  const g = s.groups.find((g) => g.id === s.currentGroup) || s.groups[0];
  const image = group
    ? camera === "group-board"
      ? "group-board-scene.jpeg"
      : "group-scene.jpeg"
    : camera === "fpp"
      ? "df311.png"
      : camera === "board"
        ? "board-scene.jpeg"
        : "79a7a.png";
  const tabs = group
    ? [
        ["group", "Nhóm"],
        ["chat", "Chat"],
        ["tasks", "Nhiệm vụ"],
        ["files", "Tệp & Nộp"],
      ]
    : T
      ? [
          ["controls", "Điều khiển"],
          ["people", "Sinh viên (28)"],
          ["chat", "Chat"],
          ["files", "Tài liệu"],
          ["quiz", "Quiz"],
        ]
      : [
          ["chat", r === "chat" ? "Chat lớp" : "Chat"],
          ["people", "Người học (28)"],
          ["files", r === "chat" ? "Đã ghim (2)" : "Tài liệu"],
        ];
  const active = tabs.some(([k]) => k === s.panel) ? s.panel : tabs[0][0];
  let inner = "";
  if (active === "chat")
    inner = `${
      r === "chat"
        ? `
          <div class="pinned">
            ${icon("pin")}<span><b>Ghim bởi giảng viên:</b> Bài tập nhóm nộp trước 23:59 thứ
              Năm.</span>
          </div>`
        : group
          ? `
            <div class="pinned">
              ${icon("pin")}<span><b>Ghim trong nhóm:</b> Mỗi bạn 1 ý, 10 phút đầu.</span>
            </div>`
          : ""
    }${chatMessages(group ? s.groupMessages : s.classMessages)}${r === "chat" ? '<p class="typing">Cô Ngọc Hân đang soạn tin…</p>' : ""}`;
  else if (active === "people") inner = peoplePanel(ctx);
  else if (active === "controls") inner = teacherPanel(ctx);
  else if (active === "group")
    inner =
      (r === "group-presenting"
        ? `<h3 class="room-section-title">Màn hình nhóm
          </h3>
          <div class="group-shared-preview">${bstSlide()}</div>
          <div class="mini-nav">
            ${b("", "slide:prev", "ghost small", "back", 'aria-label="Slide trước"')}<strong>Slide
              2/5</strong>${b("", "slide:next", "ghost small", "arrow", 'aria-label="Slide sau"')}
          </div>`
        : "") + groupPanel(ctx);
  else if (active === "tasks") inner = tasksPanel(ctx);
  else if (active === "files" && group) inner = filesPanel(ctx);
  else if (active === "quiz")
    inner = `<h3 class="room-section-title">Quiz trong buổi
      </h3>
      <div class="note-box"><strong>${esc(s.quizTitle)}</strong>
        <p class="muted" style="font-size:11px">
          3 câu · ${s.quizDuration} giây/câu · lần trước đúng 86%
        </p>
      </div>
      ${b("Phát quiz cho lớp", "launch-quiz", "primary wide", "play")}${link(
        "Mở ngân hàng Quiz",
        "quiz-editor",
        "wide",
        "quiz",
      )}`;
  else
    inner = `
      <h3 class="room-section-title">
        ${r === "chat" ? "Tin đã ghim" : "Tài liệu buổi học"}
      </h3>
      ${sharedFiles
        .map(
          ([n, size]) => `
            <div class="note-box row">
              ${icon("file")}<span class="grow">${n}</span><small class="muted">${size}</small>
            </div>`,
        )
        .join(
          "",
        )}${b("Xem slide bài 5", "preview-slide", "primary wide", "document")}`;

  const tools = group
    ? [
        [link("Bảng trắng", "whiteboard", "small", "pen")],
        [
          b(
            s.screenStream ? "Dừng chia sẻ" : "Chia sẻ màn hình",
            "share-screen",
            "small " + (s.screenStream ? "active" : ""),
            "share",
          ),
        ],
        [
          b(
            s.helpRequested ? "Đã mời GV" : "Mời giảng viên",
            "request-help",
            "small " + (s.helpRequested ? "active" : ""),
            "hand",
          ),
        ],
        [
          b(
            "Bảng nhóm",
            "expand-board",
            "small " + (s.boardExpanded ? "active" : ""),
            "board",
          ),
        ],
      ]
    : T
      ? []
      : [
          [b("Làm quiz", "launch-quiz", "small", "task")],
          [
            b(
              s.screenStream ? "Dừng chia sẻ" : "Chia sẻ màn hình",
              "share-screen",
              "small " + (s.screenStream ? "active" : ""),
              "share",
            ),
          ],
          [link("Trình chiếu PPT", "student-slides", "small", "video")],
          [
            b(
              "Xem bảng lớn",
              "expand-board",
              "small " + (s.boardExpanded ? "active" : ""),
              "board",
            ),
          ],
        ];
  const panelHead = `
    <div class="panel-head">
      <strong>${group ? "Công cụ nhóm" : T ? "Bảng điều khiển lớp" : "Công cụ lớp học"}</strong>${iconButton(
        "Đóng bảng bên (không rời phòng)",
        "toggle-panel",
        "close",
        "ghost small",
      )}
    </div>
    ${
      tools.length
        ? `
          <div class="panel-tools" role="toolbar" aria-label="${
            group ? "Công cụ nhóm" : "Công cụ lớp học"
          }">
            ${tools.map(([h]) => h).join("")}
          </div>`
        : ""
    }`;
  const chatForm =
    active === "chat"
      ? `
        <form class="chat-form" data-form="chat">
          ${iconButton("Đính kèm tệp", "attach-file", "attach", "ghost")}<input name="message"
          required maxlength="2000" autocomplete="off" value="${esc(
            s.chatDraft || "",
          )}" placeholder="${
            group
              ? "Nhắn trong Nhóm " + g.id + "…"
              : s.chatLocked && !T
                ? "Chat lớp đang khóa"
                : "Nhắn cho cả lớp…"
          }"
          aria-label="Tin nhắn" ${s.chatLocked && !group && !T ? "disabled" : ""}><button
          class="btn primary" type="submit" aria-label="Gửi tin nhắn">${icon("send")}</button>
        </form>`
      : "";
  let board = "";
  if (
    camera === "board" ||
    (camera === "group-board" && r !== "group-presenting") ||
    s.boardExpanded ||
    s.screenStream
  ) {
    board = `<section class="board-view glass ${s.boardExpanded ? "expanded" : ""}">
        <header class="board-header">
          <strong>${
            group
              ? "Màn hình nhóm"
              : "Slide đang trình chiếu · 7/15: Giải thuật Chèn (Insert) Node"
          }</strong><span
          class="row">${
            group
              ? ""
              : `<small class="muted">${icon("sync")}Đồng bộ với giảng
                  viên</small>`
          }${b(
            s.boardExpanded ? "Thu nhỏ · Esc" : "Mở lớn",
            "expand-board",
            "ghost small",
          )}</span>
        </header>
        ${
          s.screenStream
            ? '<video id="shared-screen" autoplay playsinline muted></video>'
            : bstSlide()
        }
        <footer class="board-footer">
          ${b("", "previous-slide", "ghost small", "back", 'aria-label="Slide trước"')}<span>${
            s.screenStream
              ? "Nguồn chia sẻ trên thiết bị này"
              : s.boardExpanded
                ? "Demo · " + (group ? "Slide 2/5" : "Đồng bộ với giảng viên")
                : "Thu nhỏ khung này để xem toàn bộ bảng 3D"
          }</span>${b(
            "",
            "next-slide",
            "ghost small",
            "arrow",
            'aria-label="Slide sau"',
          )}
        </footer>
      </section>`;
  }
  const groupLive =
    s.groupEnd && !group
      ? `<a class="group-live-chip" href="#/${T ? "groups-monitor" : "group-room"}">● Nhóm
          ${s.currentGroup} đang họp (${ctx.timer}) →</a>`
      : "";
  const top = group
    ? `<div class="room-title glass"><span class="group-number">${g.id}</span>
        <div>
          <strong>Nhóm ${g.id} · ${esc(g.topic)}</strong><small>Phòng thảo luận độc lập ·
            ${g.members.length} thành viên</small>
        </div>
      </div>
      <div class="room-info glass" aria-label="Trạng thái phòng nhóm">
        <span class="timer-chip">◷ ${ctx.timer} còn lại</span><span class="muted row">${icon(
          "micOn",
        )}Voice nhóm</span>${
          s.helpRequested ? pill("Đã mời giảng viên", "amber") : ""
        }
      </div>`
    : T
      ? `
        <div class="room-title glass">
          <a class="back-link" href="#/teacher">${icon(
            "back",
          )}Dashboard</a><span class="v-sep"></span>
          <div>
            <strong>${classTitle(ctx)} ${pill("Buổi 11", "blue")}</strong><small>${description} ·
              ${teacherName(ctx)} · Phòng ảo B4.02</small>
          </div>${groupLive}</div>
        <div class="room-info glass" aria-label="Trạng thái lớp">
          ${pill("LIVE", "live")}${
            s.recording
              ? `<span class="rec-chip">${icon("record")}00:42:18
                  (REC)</span>`
              : ""
          }<span class="row">${icon("people")}28 /30
            SV</span><span class="connection">${icon("connection")}42 ms · WebGL 2</span>
        </div>`
      : `
        <div class="room-title glass">
          ${logoMark()}
          <div>
            <strong>${classTitle(ctx)}</strong><small>${description}</small>
          </div>${groupLive}</div>
        <div class="room-info glass" aria-label="Trạng thái lớp">
          ${pill(s.recording ? "LIVE · REC 00:42:18" : "LIVE", "live")}<span class="row">${icon(
            "people",
          )}28/30</span><span class="connection">${icon("connection")}Kết nối
            tốt</span>
        </div>`;

  const callBar = `
    <nav class="action-toolbar glass" aria-label="Điều khiển cuộc gọi">
      ${iconButton(
        s.micro ? "Tắt micro" : "Bật micro",
        "toggle-mic",
        s.micro ? "micOn" : "mic",
        s.micro ? "active" : "muted-btn",
        `aria-pressed="${!!s.micro}"`,
      )}${iconButton(
        s.camOn ? "Tắt camera" : "Bật camera",
        "toggle-cam",
        s.camOn ? "camera" : "cameraOff",
        s.camOn ? "active" : "",
        `aria-pressed="${!!s.camOn}"`,
      )}${
        T
          ? ""
          : iconButton(
              s.handRaised ? "Hạ tay" : "Giơ tay (H)",
              "raise-hand",
              "hand",
              s.handRaised ? "raised" : "",
              `aria-pressed="${!!s.handRaised}"`,
            )
      }${T ? "" : iconButton("Biểu cảm nhanh", "reactions", "smile")}${
        !group && !T ? link("", "student-slides", "icon-only", "video") : ""
      }${iconButton(
        hasPanel ? "Ẩn bảng công cụ bên phải" : "Mở bảng công cụ bên phải",
        "toggle-panel",
        "panel",
        hasPanel ? "active" : "",
        `aria-pressed="${hasPanel}"`,
      )}${b(
        group ? "Về lớp chính" : T ? "Rời phòng" : "Rời lớp",
        group ? "return-class" : "leave-room",
        "danger exit-label",
        "exit", 
      )}${
          !group && !T && s.activeSessionId ? b(s.selectedSeat ? 'Ghế ' + s.selectedSeat : 'Đổi ghế', 'change-seat', 'small', 'swap') : ""
      }
    </nav>`;
  return `
    <main class="room ${hasPanel ? "" : "no-panel"} ${
      T ? "teacher-room" : ""
    }" style="--scene-zoom:${s.zoom};--scene-pan:${s.pan}px">
      <img class="room-scene" src="${asset(image)}" alt="${
        group ? "Phối cảnh phòng thảo luận nhóm" : "Phối cảnh lớp học UIT"
      }">${
        s.fallback2D
          ? `
            <div class="fallback-list">
              <h1>Chế độ 2D · Danh sách lớp
              </h1>
              <div style="margin-top:20px">${peoplePanel(ctx)}</div>
            </div>`
          : ""
      }
      <div class="room-top">
        ${top}
      </div>
      ${
        r === "fpp"
          ? '<div class="room-hint glass">Kéo chuột để nhìn trái/phải (±60°) · Cuộn để phóng to bảng</div>'
          : ""
      }${
        group && r === "group-presenting"
          ? '<div class="room-hint glass presenter-chip">Minh Khoa đang trình bày</div>'
          : ""
      }<button
      class="board-hotspot" data-action="expand-board"
      aria-label="Bấm bảng để xem lớn"></button>${board}${
        hasPanel
          ? `
            <aside class="room-panel glass" aria-label="${
              group ? "Bảng công cụ nhóm" : "Bảng công cụ lớp học"
            }">
              ${panelHead}
              <nav class="panel-tabs" role="tablist">
                ${tabs
                  .map(
                    ([v, t]) =>
                      `<button data-action="panel:${v}" class="${
                        active === v ? "active" : ""
                      }" role="tab" aria-selected="${
                        active === v
                      }">${t}</button>`,
                  )
                  .join("")}
              </nav>
              <div class="panel-content ${
                ["tasks", "files"].includes(active) && group
                  ? "with-footer"
                  : ""
              }">
                ${inner}
              </div>
              ${chatForm}
            </aside>`
          : ""
      }
      <div class="room-controls">
        <nav class="camera-toolbar glass" aria-label="Góc nhìn">${[
          ["2.5d", "cube", "2.5D"],
          ["fpp", "eye", "Góc nhìn thứ nhất"],
          [
            group ? "group-board" : "board",
            "board",
            group ? "Whiteboard" : "Board Focus",
          ],
          ["group", "group", "Group View"],
        ]
          .map(([v, i, t]) =>
            b(
              t,
              "camera:" + v,
              camera === v ? "active" : "ghost",
              i,
              `aria-label="${t}" aria-pressed="${camera === v}" ${v === "group" && !group ? 'disabled title="Chỉ dùng trong phòng thảo luận nhóm"' : ""}`,
            ),
          )
          .join(
            "",
          )}<span class="tool-sep"></span>${iconButton("Phóng to", "zoom-in", "zoomIn", "ghost")}${iconButton(
          "Thu nhỏ",
          "zoom-out",
          "zoomOut",
          "ghost",
        )}${iconButton(
          "Đặt lại góc nhìn",
          "reset-camera",
          "reset",
          "ghost",
        )}${toggle("follow-room", s.follow, "Theo giảng viên")}
        </nav>
        ${callBar}
      </div>
      ${r === "quiz" ? quizModal(ctx) : ""}${
        [
          "disconnected",
          "reconnecting",
          "forbidden",
          "recall",
          "webgl-error",
          "ended",
        ].includes(r)
          ? systemModal(ctx)
          : ""
      }
    </main>`;
}

function quizModal(ctx) {
  return `<div class="room-status">
      <section class="state-card quiz-card" role="dialog" aria-modal="true"
      aria-labelledby="quiz-title">
        <div class="row between">
          ${pill("☑ " + esc(ctx.state.quizTitle), "blue")}<span class="quiz-timer"
          aria-label="Thời gian còn lại">${ctx.state.quizSeconds}</span>
        </div>
        <h1 id="quiz-title">Câu ${ctx.state.quizIndex + 1}/3
        </h1>
        <p class="quiz-question">${esc(ctx.state.quizQuestion)}</p>
        <form data-form="quiz">
          <div class="grid2">
            ${ctx.state.quizOptions
              .map(
                (v, i) => `
                  <label class="quiz-option ${ctx.state.answer === i ? "selected" : ""}">
                    <input type="radio" name="answer" value="${i}" ${
                      ctx.state.answer === i ? "checked" : ""
                    } required><strong>${String.fromCharCode(
                      65 + i,
                    )}</strong><code>${esc(v)}</code>
                  </label>`,
              )
              .join("")}
          </div>
          <div class="row between muted quiz-meta">
            <span>24/30 bạn đã trả lời</span><span>Không tính điểm · luyện tập</span>
          </div>
          <div id="quiz-feedback" role="status">
          </div>
          <div class="modal-footer">
            ${b("Để sau", "close-quiz", "ghost")}<button type="submit" class="btn primary">${
              ctx.state.quizAnswered ? "Câu tiếp theo" : "Nộp câu trả lời"
            }</button>
          </div>
        </form>
      </section>
    </div>`;
}

function systemModal(ctx) {
  const defs = {
    disconnected: [
      "connection",
      "Mất kết nối với lớp học",
      "Bạn vẫn ở trong danh sách lớp. Chỗ ngồi và trạng thái giơ tay được giữ trong 5 phút.",
      `${link("Thử kết nối lại", "reconnecting", "primary", "reset")}${b("Rời lớp", "leave-room")}`,
    ],
    reconnecting: [
      "spinner",
      "Đang kết nối lại… (lần 2/5)",
      "Đồng bộ lại từ ảnh chụp trạng thái mới nhất của lớp (seq #4812), không cần tải lại trang.",
      b("Về lớp", "recover-room"),
    ],
    forbidden: [
      "lock",
      "Bạn không có quyền thực hiện thao tác này",
      "Chỉ giảng viên mới có thể chuyển sinh viên giữa các phòng. Yêu cầu đã bị máy chủ từ chối (403 · room.move).",
      `${link("Quay lại phòng nhóm", "group-room", "primary")}${b("Nhờ giảng viên", "request-help", "", "hand")}`,
    ],
    "webgl-error": [
      "△",
      "Không tải được phòng học 3D",
      "Trình duyệt không hỗ trợ WebGL 2 hoặc bị tắt tăng tốc phần cứng. Bạn vẫn có thể học ở chế độ 2D danh sách.",
      `${b("Mở chế độ 2D", "fallback-2d", "primary", "monitor")}${b("Thử lại", "recover-room", "", "reset")}`,
    ],
    ended: [
      "check",
      "Buổi học đã kết thúc",
      "Cảm ơn bạn! Bản ghi, slide và bảng trắng nhóm sẽ có trong mục Lớp học sau 15 phút.",
      `${b("Về tổng quan", "overview", "primary")}${b("Đánh giá buổi học", "rate-session", "", "star")}`,
    ],
  };
  if (ctx.route === "recall")
    return `<div class="room-status">
        <section class="state-card" role="alertdialog" aria-modal="true"
        aria-labelledby="recall-title" style="text-align:left">
          <h1 id="recall-title" style="margin-top:0">Kết thúc thảo luận nhóm?
          </h1>
          <p>
            Tất cả 30 sinh viên sẽ quay về lớp chính sau 10 giây đếm ngược. Bảng trắng, ghi chú và
            tệp của từng nhóm được lưu lại.
          </p>
          <div class="notice">
            ✓ 2 nhóm đã nộp bài · 4 nhóm chưa nộp sẽ được nhắc trước khi đóng phòng.
          </div>
          <div class="modal-footer">
            ${b("Hủy", "cancel-recall", "ghost")}${b(
              ctx.state.recallSeconds !== null
                ? "Đang gọi về · " + ctx.state.recallSeconds + "s"
                : "Kết thúc & gọi về lớp",
              "confirm-recall",
              "danger",
              "",
              "" + (ctx.state.recallSeconds !== null ? "disabled" : ""),
            )}
          </div>
        </section>
      </div>`;
  const [glyph, title, copy, actions] = defs[ctx.route];
  return `<div class="room-status">
      <section class="state-card" role="alertdialog" aria-modal="true"
      aria-labelledby="state-title">
        <div class="state-icon">
          ${
            glyph === "spinner"
              ? '<span class="spinner"></span>'
              : glyph.length > 2
                ? icon(glyph)
                : glyph
          }
        </div>
        <h1 id="state-title">${title}</h1>
        <p>${copy}</p>
        <div class="row">
          ${actions}
        </div>
        <small style="display:block;margin-top:16px;color:#8b97ab">Trạng thái mô phỏng · Demo giao
          diện</small>
      </section>
    </div>`;
}

export function loading(ctx) {
  return `<main class="loading-screen">
      <section class="state-card">${brand("Lớp học ảo")}<h1>Đang chuẩn bị lớp học 3D…
        </h1>${[
          ["Kết nối máy chủ lớp học", 100],
          ["Tải phòng học (classroom.glb · 1.9 MB)", 100],
          ["Tải avatar (6 mẫu)", ctx.state.loadingProgress],
          [
            "Đồng bộ chỗ ngồi & trạng thái",
            Math.max(0, ctx.state.loadingProgress - 54),
          ],
        ]
          .map(
            ([t, n]) =>
              `<div class="loading-stage">
                  <div class="row between">
                    <span>${t}</span><span>${n === 100 ? "✓" : n + "%"}</span>
                  </div>
                  <div class="progress" role="progressbar" aria-valuenow="${n}" aria-valuemin="0"
                  aria-valuemax="100" aria-label="${t}">
                    <i style="width:${n}%"></i>
                  </div>
                </div>`,
          )
          .join("")}<div class="skeleton">
        </div><small class="muted">Mẹo: nhấn H để giơ tay, 1–4 để đổi góc nhìn.</small>
        <p class="muted" style="font-size:10px;margin:12px 0">
          Demo tiến trình tải · chưa kết nối máy chủ lớp học hay GLB.
        </p>${b("Tiếp tục vào lớp", "complete-loading", "primary wide")}</section>
    </main>`;
}

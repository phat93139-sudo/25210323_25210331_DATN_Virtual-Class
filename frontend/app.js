"use strict";

const apiBase = window.location.port === "5500" || window.location.protocol === "file:"
    ? "http://127.0.0.1:8000" : window.location.origin;

function readCurrentUser() {
    const value = localStorage.getItem("currentUser");
    if (!value) return null;
    try {
        return JSON.parse(value);
    } catch (error) {
        console.error("Dữ liệu phiên đăng nhập không hợp lệ:", error);
        localStorage.removeItem("currentUser");
        return null;
    }
}

async function apiRequest(path, options = {}) {
    const headers = new Headers(options.headers);
    const token = readCurrentUser()?.access_token;
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${apiBase}${path}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        let data = null;
        try {
            data = await response.json();
        } catch {
            // Máy chủ có thể trả trang lỗi thay vì JSON.
        }

        const message = typeof data?.detail === "string"
            ? data.detail
            : `Yêu cầu thất bại (HTTP ${response.status}).`;

        const wrongOldPassword =
            path === "/auth/doi-mat-khau" &&
            String(options.method || "GET").toUpperCase() === "PUT" &&
            response.status === 401 &&
            data?.detail === "Mật khẩu cũ không chính xác.";

        if (
            response.status === 401 &&
            !wrongOldPassword &&
            document.body.dataset.page !== "login"
        ) {
            localStorage.removeItem("currentUser");
            window.location.replace("login.html");
        }

        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    return response;
}

const statusLabels = {
    DANG_HOC: "Đang học", BAO_LUU: "Bảo lưu", TOT_NGHIEP: "Đã tốt nghiệp", THOI_HOC: "Nghỉ học",
    DANG_CONG_TAC: "Đang công tác", TAM_NGHI: "Tạm nghỉ", NGHI_VIEC: "Nghỉ việc"
};

const pageTitles = {
    overview: "Tổng quan",
    teachers: "Quản lý giảng viên",
    students: "Quản lý sinh viên",
    courses: "Quản lý môn học",
    classes: "Lớp học phần",
    semesters: "Quản lý học kỳ",
    accounts: "Tài khoản và phân quyền",
    "my-classes": "Lớp học phần phụ trách",
    schedule: "Lịch học",
    grades: "Quản lý điểm",
    profile: "Hồ sơ cá nhân",
    registration: "Đăng ký học phần",
    results: "Kết quả học tập"
};

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = String(value ?? "");
    return element.innerHTML;
}

function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "error" : ""}`;
    toast.setAttribute("role", "status");
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = type === "error" ? "!" : "✓";
    const text = document.createElement("span");
    text.textContent = message;
    toast.append(icon, text);
    container.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3200);
}

function showSection(sectionId) {
    const nextSection = document.getElementById(sectionId);
    if (!nextSection) return;

    document.querySelectorAll(".page-section").forEach((section) => section.classList.remove("active"));
    document.querySelectorAll("[data-section]").forEach((link) => {
        link.classList.toggle("active", link.dataset.section === sectionId);
    });
    nextSection.classList.add("active");

    const title = document.getElementById("pageTitle");
    if (title) title.textContent = pageTitles[sectionId] || "UniAdmin";
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebarOverlay")?.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function initializeNavigation() {
    document.querySelectorAll("[data-section]").forEach((link) => {
        link.addEventListener("click", () => showSection(link.dataset.section));
    });
    document.querySelectorAll("[data-section-link]").forEach((link) => {
        link.addEventListener("click", () => showSection(link.dataset.sectionLink));
    });

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    document.querySelector("[data-menu-toggle]")?.addEventListener("click", () => {
        sidebar?.classList.toggle("open");
        overlay?.classList.toggle("open");
    });
    overlay?.addEventListener("click", () => {
        sidebar?.classList.remove("open");
        overlay.classList.remove("open");
    });

    document.querySelectorAll("[data-logout]").forEach((button) => {
        button.addEventListener("click", async () => {
            try {
                await apiRequest("/auth/logout", { method: "POST" });
                localStorage.removeItem("currentUser");
                window.location.href = "login.html";
            } catch (error) {
                console.error("Lỗi đăng xuất:", error);
                showToast(error.message, "error");
            }
        });
    });

}

function initializeModals() {
    const closeModal = (modal) => {
        if (modal?.querySelector('[aria-busy="true"]')) return;
        modal?.classList.remove("open");
    };
    document.querySelectorAll("[data-open-modal]").forEach((button) => {
        button.addEventListener("click", () => document.getElementById(button.dataset.openModal)?.classList.add("open"));
    });
    document.querySelectorAll("[data-close-modal]").forEach((button) => {
        button.addEventListener("click", () => closeModal(button.closest(".modal-backdrop")));
    });
    document.querySelectorAll(".modal-backdrop").forEach((modal) => {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) closeModal(modal);
        });
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach(closeModal);
    });
}

async function loadStudentProfile() {
    try {
        const response = await apiRequest("/sinh-vien/me");
        if (!response.ok) {
            throw new Error("Không thể tải thông tin sinh viên từ API");
        }
        
        const data = await response.json();

        const welcomeHeading = document.querySelector(".welcome-panel h2");
        if (welcomeHeading) {
            welcomeHeading.textContent = `Xin chào, ${data.ho_ten}!`;
        }

        const sidebarName = document.querySelector(".sidebar-profile .profile-copy strong");
        const sidebarSub = document.querySelector(".sidebar-profile .profile-copy span");
        if (sidebarName) sidebarName.textContent = data.ho_ten;
        if (sidebarSub) sidebarSub.textContent = data.ma_sinh_vien;

        const nameParts = data.ho_ten.trim().split(" ");
        const initials = nameParts.length >= 2 
            ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
            : data.ho_ten.slice(0, 2).toUpperCase();

        document.querySelectorAll(".avatar").forEach((avatar) => {
            avatar.textContent = initials;
        });

        if (document.getElementById("profileStudentId")) {
            document.getElementById("profileStudentId").value = data.ma_sinh_vien || "";
            document.getElementById("profileFullName").value = data.ho_ten || "";
            document.getElementById("profileDob").value = data.ngay_sinh || "";
            document.getElementById("profilePhone").value = data.so_dien_thoai || "Chưa cập nhật";
            document.getElementById("profileAddress").value = data.dia_chi || "Chưa cập nhật";
            document.getElementById("profileStatus").value = statusLabels[data.trang_thai] || data.trang_thai;
        }
    } catch (error) {
        console.error("Lỗi:", error);
        showToast(error.message, "error");
    }
}

async function loadTeacherProfile() {
    try {
        const response = await apiRequest("/giang-vien/me");
        if (!response.ok) {
            throw new Error("Không thể kết nối đến máy chủ giảng viên");
        }
        
        const gv = await response.json();

        const welcomeHeading = document.querySelector(".welcome-panel h2");
        if (welcomeHeading) {
            welcomeHeading.textContent = `Chào ${gv.ho_ten}!`;
        }

        const sidebarName = document.querySelector(".sidebar-profile .profile-copy strong");
        const sidebarSub = document.querySelector(".sidebar-profile .profile-copy span");
        if (sidebarName) sidebarName.textContent = gv.ho_ten;
        if (sidebarSub) sidebarSub.textContent = gv.chuyen_mon || "Chưa cập nhật chuyên môn";

        const nameParts = gv.ho_ten.trim().split(" ");
        const initials = nameParts.length >= 2 
            ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
            : gv.ho_ten.slice(0, 2).toUpperCase();

        document.querySelectorAll(".avatar").forEach((avatar) => {
            avatar.textContent = initials;
        });

        const profileValues = {
            teacherProfileName: gv.ho_ten || "",
            teacherProfileEmail: gv.email || "Chưa cập nhật",
            teacherProfilePhone: gv.so_dien_thoai || "Chưa cập nhật",
            teacherProfileSpecialty: gv.chuyen_mon || "Chưa cập nhật",
            teacherProfileId: gv.ma_giao_vien || "",
            teacherProfileStatus: statusLabels[gv.trang_thai] || gv.trang_thai || ""
        };
        for (const [id, value] of Object.entries(profileValues)) {
            const input = document.getElementById(id);
            if (input) input.value = value;
        }
    } catch (err) {
        console.error("Lỗi cập nhật giảng viên:", err);
        showToast(err.message, "error");
    }
}

async function loadAdminStats() {
    const message = document.getElementById("adminOverviewMessage");
    if (!message) return;

    const stats = [
        ["adminStatStudents", "tong_sinh_vien"],
        ["adminStatTeachers", "tong_giang_vien"],
        ["adminStatCourses", "tong_mon_hoc"]
    ];
    const classCount = document.getElementById("adminStatClasses");
    const registrationList = document.getElementById("adminRegistrationList");
    const semesterList = document.getElementById("adminOpenSemesterList");
    const topbar = document.getElementById("adminTopbarSemester");

    if (!classCount || !registrationList || !semesterList || !topbar) {
        console.error("Thiếu cấu trúc Tổng quan giáo vụ.");
        return;
    }

    const requestId = String(
        Number(message.dataset.requestId || "0") + 1
    );
    message.dataset.requestId = requestId;
    message.textContent = "Đang tải dữ liệu tổng quan.";
    message.setAttribute("aria-busy", "true");

    function listState(container, text) {
        const state = document.createElement("div");
        state.className = "empty-state";
        state.textContent = text;
        container.replaceChildren(state);
    }

    function makeItem(title, subtitle, badgeText, badgeClass) {
        const item = document.createElement("div");
        item.className = "list-item";

        const copy = document.createElement("div");
        copy.className = "list-copy";

        const heading = document.createElement("strong");
        heading.textContent = title;

        const detail = document.createElement("span");
        detail.textContent = subtitle;
        copy.append(heading, detail);

        const badge = document.createElement("span");
        badge.className = `badge ${badgeClass}`;
        badge.textContent = badgeText;

        item.append(copy, badge);
        return item;
    }

    function displayDatetime(value) {
        return String(value ?? "").replace("T", " ");
    }

    async function fetchData(path, expectList = false) {
        const response = await apiRequest(path);
        if (!response.ok) {
            throw new Error(`Không tải được ${path}: HTTP ${response.status}`);
        }

        const data = await response.json();
        if (expectList && !Array.isArray(data)) {
            throw new Error(`Response danh sách không hợp lệ: ${path}`);
        }
        return data;
    }

    for (const [id] of stats) {
        const element = document.getElementById(id);
        if (element) element.textContent = "—";
    }
    classCount.textContent = "—";
    topbar.textContent = "Trang giáo vụ";
    listState(registrationList, "Đang tải tình hình đăng ký.");
    listState(semesterList, "Đang tải học kỳ.");

    const results = await Promise.allSettled([
        fetchData("/sinh-vien/thong-ke/tong-quan"),
        fetchData("/lop-hoc-phan/", true),
        fetchData("/lop-hoc-phan/dang-ky-mo", true),
        fetchData("/hoc-ky/", true)
    ]);

    if (message.dataset.requestId !== requestId) return;

    const errors = [];
    const [summary, classes, registrations, semesters] = results;

    if (summary.status === "fulfilled") {
        for (const [id, key] of stats) {
            const element = document.getElementById(id);
            const value = summary.value?.[key];

            if (!Number.isSafeInteger(value) || value < 0) {
                errors.push(`Thống kê ${key} không hợp lệ.`);
                continue;
            }
            if (element) element.textContent = String(value);
        }
    } else {
        errors.push(`Thống kê: ${summary.reason.message}`);
    }

    if (classes.status === "fulfilled") {
        classCount.textContent = String(classes.value.length);
    } else {
        errors.push(`Danh sách lớp: ${classes.reason.message}`);
    }

    if (registrations.status === "fulfilled") {
        if (registrations.value.length === 0) {
            listState(
                registrationList,
                "Không có lớp thuộc học kỳ đang mở đăng ký."
            );
        } else {
            const fragment = document.createDocumentFragment();

            for (const row of registrations.value) {
                fragment.appendChild(makeItem(
                    `${row.ma_lop_hoc_phan} · ${row.ten_lop}`,
                    `${row.ten_mon_hoc} · ${row.ten_hoc_ky}`,
                    `${row.so_da_dang_ky} / ${row.si_so_toi_da}`,
                    row.so_da_dang_ky >= row.si_so_toi_da
                        ? "warning"
                        : "info"
                ));
            }
            registrationList.replaceChildren(fragment);
        }
    } else {
        listState(registrationList, "Không tải được tình hình đăng ký.");
        errors.push(`Đăng ký: ${registrations.reason.message}`);
    }

    if (semesters.status === "fulfilled") {
        const open = semesters.value.filter(
            (row) => row.trang_thai === "MO"
        );

        if (open.length === 0) {
            listState(semesterList, "Không có học kỳ ở trạng thái Mở.");
            topbar.textContent = "Không có học kỳ ở trạng thái Mở";
        } else {
            const fragment = document.createDocumentFragment();

            for (const row of open) {
                fragment.appendChild(makeItem(
                    `${row.ten_hoc_ky} · ${row.nam_hoc}`,
                    `Đăng ký: ${displayDatetime(row.ngay_mo_dang_ky)} ` +
                    `– ${displayDatetime(row.ngay_dong_dang_ky)}. ` +
                    `Hạn điểm: ${displayDatetime(row.han_nhap_sua_diem)}.`,
                    "Trạng thái Mở",
                    "info"
                ));
            }
            semesterList.replaceChildren(fragment);
            topbar.textContent =
                `${open.length} học kỳ ở trạng thái Mở`;
        }
    } else {
        listState(semesterList, "Không tải được danh sách học kỳ.");
        errors.push(`Học kỳ: ${semesters.reason.message}`);
    }

    message.textContent = errors.length > 0
        ? `Chưa tải đủ dữ liệu. ${errors.join(" ")}`
        : "Đã tải dữ liệu tổng quan. Số đăng ký chỉ tính trạng thái DANG_KY; " +
          "trạng thái Mở của học kỳ không thay thế cửa sổ thời gian đăng ký.";

    message.setAttribute("aria-busy", "false");
}
``
async function loadAdminTeacherTable() {
    const body = document.getElementById("teacherTableBody");
    if (!body) return;

    try {
        const res = await apiRequest("/giang-vien/");
        if (!res.ok) throw new Error("Không thể tải danh sách giảng viên");
        
        const teacherList = await res.json();

        if (teacherList.length === 0) {
            body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><strong>Chưa có dữ liệu giảng viên</strong></div></td></tr>`;
            return;
        }

        body.innerHTML = teacherList.map((gv) => `
            <tr>
                <td class="cell-title">${escapeHtml(gv.ma_giao_vien)}</td>
                <td>
                    <span class="cell-title">${escapeHtml(gv.ho_ten)}</span>
                    <span class="cell-subtitle">Mã ND: ${escapeHtml(gv.ma_nguoi_dung || "—")}</span>
                </td>
                <td>${escapeHtml(gv.email || "—")}</td>
                <td>${escapeHtml(gv.so_dien_thoai || "—")}</td>
                <td>${escapeHtml(gv.chuyen_mon || "Chưa cập nhật")}</td>
                <td>
                    <span class="badge ${gv.trang_thai === 'DANG_CONG_TAC' ? 'success' : 'neutral'}">
                        ${escapeHtml(statusLabels[gv.trang_thai] || gv.trang_thai)}
                    </span>
                </td>
            </tr>
        `).join("");

    } catch (err) {
        console.error("Lỗi tải bảng giảng viên:", err);
        showToast(err.message, "error");
    }
}

let currentStudentList = [];

async function loadAdminStudentTable() {
    const body = document.getElementById("studentTableBody");
    if (!body) return;

    try {
        const res = await apiRequest("/sinh-vien/");
        if (!res.ok) throw new Error("Không thể kết nối danh sách sinh viên");
        
        currentStudentList = await res.json();
        renderAdminStudents(); // Hiển thị ra bảng sau khi tải xong

    } catch (err) {
        console.error("Lỗi tải bảng sinh viên:", err);
        showToast(err.message, "error");
        body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><strong>Lỗi kết nối máy chủ</strong></div></td></tr>`;
    }
}


let currentModalMode = "create";
let editingStudentId = null;

const statusMapToDb = {
    active: "DANG_HOC",
    paused: "BAO_LUU",
    graduated: "TOT_NGHIEP",
    leave: "THOI_HOC"
};

const statusMapToSelect = {
    DANG_HOC: "active",
    BAO_LUU: "paused",
    TOT_NGHIEP: "graduated",
    THOI_HOC: "leave"
};
function renderAdminStudents() {
    const body = document.getElementById("studentTableBody");
    if (!body) return;

    const keyword = document.getElementById("studentSearch")?.value.trim().toLowerCase() || "";
    const selectedStatus = document.getElementById("studentStatus")?.value || "all";

    const filtered = currentStudentList.filter((sv) => {
        const strId = String(sv.ma_sinh_vien).toLowerCase();
        const strUserId = String(sv.ma_nguoi_dung || "").toLowerCase();
        const strName = (sv.ho_ten || "").toLowerCase();
        
        const matchSearch = strId.includes(keyword) || strUserId.includes(keyword) || strName.includes(keyword);
        let matchStatus = true;
        if (selectedStatus !== "all") {
            matchStatus = sv.trang_thai === statusMapToDb[selectedStatus];
        }
        return matchSearch && matchStatus;
    });

    if (filtered.length === 0) {
        body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><strong>Không tìm thấy sinh viên phù hợp</strong></div></td></tr>`;
        return;
    }

    const getBadgeClass = (status) => {
        switch (status) {
            case "DANG_HOC": return "badge success";
            case "BAO_LUU": return "badge warning";
            case "TOT_NGHIEP": return "badge info";
            case "THOI_HOC": return "badge danger";
            default: return "badge";
        }
    };

    body.innerHTML = filtered.map((sv) => `
        <tr>
            <td class="cell-title">${escapeHtml(sv.ma_sinh_vien)}</td>
            <td>
                <span class="cell-title">${escapeHtml(sv.ho_ten)}</span>
                <span class="cell-subtitle">Mã ND: ${escapeHtml(sv.ma_nguoi_dung || "—")}</span>
            </td>
            <td>${escapeHtml(sv.ngay_sinh || "—")}</td>
            <td>${escapeHtml(sv.so_dien_thoai || "—")}</td>
            <td>
                <span class="${getBadgeClass(sv.trang_thai)}">
                    ${escapeHtml(statusLabels[sv.trang_thai] || sv.trang_thai)}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-sm" data-edit-student="${escapeHtml(sv.ma_sinh_vien)}">Sửa</button>
                    <button class="btn btn-danger btn-sm" data-delete-student="${escapeHtml(sv.ma_sinh_vien)}">Xóa</button>
                </div>
            </td>
        </tr>
    `).join("");

    body.querySelectorAll("[data-edit-student]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const maSv = btn.dataset.editStudent;
            const sv = currentStudentList.find((item) => item.ma_sinh_vien === maSv);
            if (!sv) return;

            currentModalMode = "edit";
            editingStudentId = maSv;

            document.getElementById("studentModalTitle").textContent = "Chỉnh sửa thông tin sinh viên";
            const saveBtn = document.querySelector("#studentForm button[type='submit']");
            if (saveBtn) saveBtn.textContent = "Cập nhật";

            const idInput = document.getElementById("studentId");
            idInput.value = sv.ma_sinh_vien;
            idInput.disabled = true; // Không cho sửa khóa chính

            document.getElementById("studentName").value = sv.ho_ten || "";
            document.getElementById("studentBirthday").value = sv.ngay_sinh || "";
            document.getElementById("studentPhone").value = sv.so_dien_thoai || "";
            document.getElementById("studentEmail").value = sv.email || "";
            document.getElementById("studentEmail").disabled = true;
            document.getElementById("studentUsername").disabled = true;
            document.getElementById("studentPassword").disabled = true;
            document.getElementById("studentUsername").required = false;
            document.getElementById("studentPassword").required = false;
            document.getElementById("newStudentStatus").value = statusMapToSelect[sv.trang_thai] || "active";

            document.getElementById("studentModal")?.classList.add("open");
        });
    });

    body.querySelectorAll("[data-delete-student]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const maSv = btn.dataset.deleteStudent;
            const sv = currentStudentList.find((item) => item.ma_sinh_vien === maSv);
            const ten = sv ? sv.ho_ten : `Mã ${maSv}`;

            if (!window.confirm(`Bạn có chắc chắn muốn xóa sinh viên ${ten}?`)) return;

            try {
                const res = await apiRequest(`/sinh-vien/${encodeURIComponent(maSv)}`, { method: "DELETE" });
                if (!res.ok) throw new Error("Xóa thất bại");

                showToast("Đã xóa sinh viên thành công!");
                loadAdminStats();
                loadAdminStudentTable();
            } catch (err) {
                console.error("Lỗi xóa:", err);
                showToast(err.message, "error");
            }
        });
    });
}

function initializeAdminSemesters() {
    const section = document.getElementById("semesters");
    const body = document.getElementById("semesterTableBody");
    const form = document.getElementById("semesterForm");
    const fields = document.getElementById("semesterFields");
    const editor = document.getElementById("semesterEditor");
    const message = document.getElementById("semesterMessage");
    const formError = document.getElementById("semesterFormError");
    const title = document.getElementById("semesterFormTitle");
    const reloadButton = document.getElementById("semesterReload");
    const createButton = document.getElementById("semesterCreate");
    const cancelButton = document.getElementById("semesterCancel");
    const saveButton = document.getElementById("semesterSave");

    if (
        !section || !body || !form || !fields || !editor ||
        !message || !formError || !title || !reloadButton ||
        !createButton || !cancelButton || !saveButton
    ) {
        console.error("Thiếu cấu trúc HTML quản lý học kỳ.");
        return;
    }
    if (section.dataset.semesterInitialized === "true") return;

    const inputIds = {
        ma_hoc_ky: "semesterId",
        ten_hoc_ky: "semesterName",
        nam_hoc: "semesterAcademicYear",
        trang_thai: "semesterStatus",
        ngay_bat_dau: "semesterStartDate",
        ngay_ket_thuc: "semesterEndDate",
        ngay_mo_dang_ky: "semesterRegistrationOpen",
        ngay_dong_dang_ky: "semesterRegistrationClose",
        han_nhap_sua_diem: "semesterGradeDeadline"
    };
    const inputs = {};
    for (const [key, id] of Object.entries(inputIds)) {
        const input = document.getElementById(id);
        if (!input) {
            console.error(`Thiếu trường học kỳ: ${id}`);
            return;
        }
        inputs[key] = input;
    }

    section.dataset.semesterInitialized = "true";

    const datetimeKeys = new Set([
        "ngay_mo_dang_ky",
        "ngay_dong_dang_ky",
        "han_nhap_sua_diem"
    ]);
    const columns = [
        "ma_hoc_ky",
        "ten_hoc_ky",
        "nam_hoc",
        "ngay_bat_dau",
        "ngay_ket_thuc",
        "trang_thai",
        "ngay_mo_dang_ky",
        "ngay_dong_dang_ky",
        "han_nhap_sua_diem"
    ];

    let semesters = [];
    let editingSemester = null;
    let busy = false;
    let hasLoaded = false;

    function normalizeDatetime(value) {
        const text = String(value ?? "").replace(" ", "T");
        return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)
            ? `${text}:00`
            : text;
    }

    function setFormError(text) {
        formError.textContent = text;
        formError.classList.toggle("visible", Boolean(text));
    }

    function setBusy(value) {
        busy = value;
        reloadButton.disabled = value;
        createButton.disabled = value;
        fields.disabled = value || editor.hidden;
        section.setAttribute("aria-busy", String(value));
        body.querySelectorAll("button").forEach((button) => {
            button.disabled = value;
        });
    }

    function showTableState(text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = 10;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        body.replaceChildren(row);
    }

    function closeEditor() {
        editor.hidden = true;
        fields.disabled = true;
        editingSemester = null;
        inputs.ma_hoc_ky.readOnly = false;
        form.reset();
        setFormError("");
    }

    function openEditor(item = null) {
        if (busy) return;
        form.reset();
        setFormError("");
        editingSemester = item ? { ...item } : null;

        for (const [key, input] of Object.entries(inputs)) {
            if (item) {
                input.value = datetimeKeys.has(key)
                    ? normalizeDatetime(item[key])
                    : String(item[key] ?? "");
            } else {
                input.value = key === "trang_thai" ? "DONG" : "";
            }
        }

        inputs.ma_hoc_ky.readOnly = Boolean(item);
        title.textContent = item ? "Cập nhật học kỳ" : "Thêm học kỳ";
        saveButton.textContent = item ? "Cập nhật học kỳ" : "Lưu học kỳ";
        editor.hidden = false;
        fields.disabled = false;
        editor.scrollIntoView({ behavior: "smooth", block: "start" });
        (item ? inputs.ten_hoc_ky : inputs.ma_hoc_ky).focus();
    }

    function renderSemesters() {
        if (semesters.length === 0) {
            showTableState("Chưa có học kỳ. Chọn Thêm học kỳ để tạo mới.");
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of semesters) {
            const row = document.createElement("tr");

            for (const key of columns) {
                const cell = document.createElement("td");
                if (key === "trang_thai") {
                    const badge = document.createElement("span");
                    badge.className = item[key] === "MO"
                        ? "badge success"
                        : "badge neutral";
                    badge.textContent = item[key] === "MO"
                        ? "Mở"
                        : item[key] === "DONG" ? "Đóng" : String(item[key]);
                    cell.appendChild(badge);
                } else {
                    cell.textContent = datetimeKeys.has(key)
                        ? String(item[key] ?? "").replace("T", " ")
                        : String(item[key] ?? "");
                }
                row.appendChild(cell);
            }

            const actionsCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "table-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "btn btn-secondary btn-sm";
            editButton.textContent = "Sửa";
            editButton.disabled = busy;
            editButton.addEventListener("click", () => openEditor(item));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "btn btn-danger btn-sm";
            deleteButton.textContent = "Xóa";
            deleteButton.disabled = busy;
            deleteButton.addEventListener("click", () => deleteSemester(item));

            actions.append(editButton, deleteButton);
            actionsCell.appendChild(actions);
            row.appendChild(actionsCell);
            fragment.appendChild(row);
        }
        body.replaceChildren(fragment);
    }

    async function loadSemesters() {
        message.textContent = "Đang tải danh sách học kỳ.";
        body.setAttribute("aria-busy", "true");
        showTableState("Đang tải dữ liệu.");

        try {
            const response = await apiRequest("/hoc-ky/");
            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error("Response danh sách học kỳ không hợp lệ.");
            }
            semesters = data;
            hasLoaded = true;
            renderSemesters();
            message.textContent = `Đã tải ${data.length} học kỳ.`;
            return true;
        } catch (error) {
            semesters = [];
            hasLoaded = false;
            showTableState("Không tải được dữ liệu. Chọn Tải lại để thử lại.");
            message.textContent = `Lỗi tải học kỳ: ${error.message}`;
            return false;
        } finally {
            body.setAttribute("aria-busy", "false");
        }
    }

    async function reloadSemesters() {
        if (busy) return;
        setBusy(true);
        try {
            await loadSemesters();
        } finally {
            setBusy(false);
        }
    }

    async function deleteSemester(item) {
        if (busy) return;
        const confirmed = window.confirm(
            `Xóa học kỳ "${item.ten_hoc_ky}" (${item.ma_hoc_ky})?\n` +
            "Học kỳ đang được lớp tham chiếu sẽ không thể xóa."
        );
        if (!confirmed) return;

        setBusy(true);
        try {
            await apiRequest(
                `/hoc-ky/${encodeURIComponent(item.ma_hoc_ky)}`,
                { method: "DELETE" }
            );
        } catch (error) {
            message.textContent = `Không xóa được học kỳ: ${error.message}`;
            showToast(error.message, "error");
            setBusy(false);
            return;
        }

        try {
            if (editingSemester?.ma_hoc_ky === item.ma_hoc_ky) {
                closeEditor();
            }
            showToast("Đã xóa học kỳ.");
            const refreshed = await loadSemesters();
            if (!refreshed) {
                message.textContent =
                    "Đã xóa học kỳ, nhưng chưa tải lại được danh sách. " +
                    "Chọn Tải lại; không cần gửi lại thao tác xóa.";
            }
        } finally {
            setBusy(false);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy) return;
        setFormError("");
        if (!form.reportValidity()) return;

        const values = {};
        for (const [key, input] of Object.entries(inputs)) {
            values[key] = datetimeKeys.has(key)
                ? normalizeDatetime(input.value)
                : input.value.trim();
        }

        if (Object.values(values).some((value) => value === "")) {
            setFormError("Không được để trống hoặc chỉ nhập khoảng trắng.");
            return;
        }

        const isEdit = editingSemester !== null;
        const payload = {};

        for (const [key, value] of Object.entries(values)) {
            if (isEdit && key === "ma_hoc_ky") continue;
            const previous = isEdit
                ? datetimeKeys.has(key)
                    ? normalizeDatetime(editingSemester[key])
                    : String(editingSemester[key] ?? "")
                : null;

            if (!isEdit || value !== previous) {
                payload[key] = value;
            }
        }

        if (isEdit && Object.keys(payload).length === 0) {
            setFormError("Chưa có thông tin thay đổi để cập nhật.");
            return;
        }

        const path = isEdit
            ? `/hoc-ky/${encodeURIComponent(editingSemester.ma_hoc_ky)}`
            : "/hoc-ky/";

        setBusy(true);
        saveButton.textContent = "Đang lưu.";

        try {
            await apiRequest(path, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            setFormError(error.message);
            showToast(error.message, "error");
            saveButton.textContent = isEdit
                ? "Cập nhật học kỳ"
                : "Lưu học kỳ";
            setBusy(false);
            return;
        }

        try {
            closeEditor();
            showToast(isEdit ? "Đã cập nhật học kỳ." : "Đã tạo học kỳ.");
            const refreshed = await loadSemesters();
            if (!refreshed) {
                message.textContent =
                    "Đã lưu học kỳ, nhưng chưa tải lại được danh sách. " +
                    "Chọn Tải lại; không cần gửi lại thao tác lưu.";
            }
        } finally {
            saveButton.textContent = "Lưu học kỳ";
            setBusy(false);
        }
    });

    createButton.addEventListener("click", () => openEditor());
    cancelButton.addEventListener("click", () => {
        if (!busy) closeEditor();
    });
    reloadButton.addEventListener("click", reloadSemesters);

    document.querySelectorAll(
        '[data-section="semesters"], [data-section-link="semesters"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            if (!hasLoaded && !busy) {
                void reloadSemesters();
            }
        });
    });

    closeEditor();
    void reloadSemesters();
}

function initializeAdminClasses() {
    const ids = [
        "classes", "classTableBody", "classForm", "classFields",
        "classEditor", "classMessage", "classFormError",
        "classFormTitle", "classReload", "classCreate",
        "classCancel", "classSave", "classId", "className",
        "classCourse", "classSemester", "classTeacher", "classCapacity",
        "classSemesterFilter", "classCourseFilter", "classTeacherFilter"
    ];
    const elements = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc quản lý lớp: ${id}`);
            return;
        }
        elements[id] = element;
    }

    const section = elements.classes;
    if (section.dataset.classesInitialized === "true") return;
    section.dataset.classesInitialized = "true";

    const inputs = {
        ma_lop_hoc_phan: elements.classId,
        ten_lop: elements.className,
        ma_mon_hoc: elements.classCourse,
        ma_hoc_ky: elements.classSemester,
        ma_giao_vien: elements.classTeacher,
        si_so_toi_da: elements.classCapacity
    };
    const filters = {
        ma_hoc_ky: elements.classSemesterFilter,
        ma_mon_hoc: elements.classCourseFilter,
        ma_giao_vien: elements.classTeacherFilter
    };

    let courses = [];
    let semesters = [];
    let teachers = [];
    let editingClass = null;
    let busy = false;
    let referencesReady = false;

    function setError(text) {
        elements.classFormError.textContent = text;
        elements.classFormError.classList.toggle("visible", Boolean(text));
    }

    function setBusy(value) {
        busy = value;
        section.setAttribute("aria-busy", String(value));
        elements.classReload.disabled = value;
        elements.classCreate.disabled = value || !referencesReady;
        elements.classFields.disabled =
            value || !referencesReady || elements.classEditor.hidden;

        for (const filter of Object.values(filters)) {
            filter.disabled = value || !referencesReady;
        }
        elements.classTableBody.querySelectorAll("button").forEach((button) => {
            button.disabled = value || !referencesReady;
        });
    }

    function showTableState(text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = 7;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        elements.classTableBody.replaceChildren(row);
    }

    function fillSelect(select, rows, key, label, placeholder) {
        const previous = select.value;
        const fragment = document.createDocumentFragment();
        const empty = document.createElement("option");
        empty.value = "";
        empty.textContent = placeholder;
        fragment.appendChild(empty);

        for (const row of rows) {
            const option = document.createElement("option");
            option.value = row[key];
            option.textContent = `${row[key]} · ${label(row)}`;
            fragment.appendChild(option);
        }

        select.replaceChildren(fragment);
        if (rows.some((row) => row[key] === previous)) {
            select.value = previous;
        } else if (previous) {
            const missing = document.createElement("option");
            missing.value = previous;
            missing.textContent = `${previous} · Không còn trong danh mục vừa tải`;
            select.appendChild(missing);
            select.value = previous;
        }
    }

    function populateSelects() {
        fillSelect(
            inputs.ma_mon_hoc, courses, "ma_mon_hoc",
            (row) => row.ten_mon_hoc, "Chọn môn học"
        );
        fillSelect(
            inputs.ma_hoc_ky, semesters, "ma_hoc_ky",
            (row) => row.ten_hoc_ky, "Chọn học kỳ"
        );
        fillSelect(
            inputs.ma_giao_vien, teachers, "ma_giao_vien",
            (row) => `${row.ho_ten} (${statusLabels[row.trang_thai] || row.trang_thai})`,
            "Chọn giảng viên"
        );
        fillSelect(
            filters.ma_mon_hoc, courses, "ma_mon_hoc",
            (row) => row.ten_mon_hoc, "Tất cả môn học"
        );
        fillSelect(
            filters.ma_hoc_ky, semesters, "ma_hoc_ky",
            (row) => row.ten_hoc_ky, "Tất cả học kỳ"
        );
        fillSelect(
            filters.ma_giao_vien, teachers, "ma_giao_vien",
            (row) => row.ho_ten, "Tất cả giảng viên"
        );
    }

    function selectExistingValue(select, value) {
        if (!Array.from(select.options).some((option) => option.value === value)) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = `${value} · Không có trong danh mục vừa tải`;
            select.appendChild(option);
        }
        select.value = value;
    }

    function closeEditor() {
        elements.classEditor.hidden = true;
        elements.classFields.disabled = true;
        editingClass = null;
        elements.classForm.reset();
        inputs.ma_lop_hoc_phan.readOnly = false;
        setError("");
    }

    function openEditor(item = null) {
        if (busy || !referencesReady) return;
        elements.classForm.reset();
        setError("");
        editingClass = item ? { ...item } : null;

        inputs.ma_lop_hoc_phan.value = item?.ma_lop_hoc_phan ?? "";
        inputs.ma_lop_hoc_phan.readOnly = Boolean(item);
        inputs.ten_lop.value = item?.ten_lop ?? "";
        inputs.si_so_toi_da.value = String(item?.si_so_toi_da ?? 50);

        for (const key of ["ma_mon_hoc", "ma_hoc_ky", "ma_giao_vien"]) {
            if (item) {
                selectExistingValue(inputs[key], item[key]);
            } else {
                inputs[key].value = "";
            }
        }

        elements.classFormTitle.textContent =
            item ? "Cập nhật lớp học phần" : "Thêm lớp học phần";
        elements.classSave.textContent = item ? "Cập nhật lớp" : "Lưu lớp";
        elements.classEditor.hidden = false;
        elements.classFields.disabled = false;
        elements.classEditor.scrollIntoView({
            behavior: "smooth", block: "start"
        });
        (item ? inputs.ten_lop : inputs.ma_lop_hoc_phan).focus();
    }

    function lookupLabel(rows, key, value, nameKey) {
        const row = rows.find((entry) => entry[key] === value);
        return row ? `${value} · ${row[nameKey]}` : value;
    }

    function renderClasses(rows) {
        if (rows.length === 0) {
            showTableState("Không có lớp học phần phù hợp với bộ lọc.");
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of rows) {
            const row = document.createElement("tr");
            const values = [
                item.ma_lop_hoc_phan,
                item.ten_lop,
                lookupLabel(
                    courses, "ma_mon_hoc", item.ma_mon_hoc, "ten_mon_hoc"
                ),
                lookupLabel(
                    semesters, "ma_hoc_ky", item.ma_hoc_ky, "ten_hoc_ky"
                ),
                lookupLabel(
                    teachers, "ma_giao_vien", item.ma_giao_vien, "ho_ten"
                ),
                item.si_so_toi_da
            ];
            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = String(value ?? "");
                row.appendChild(cell);
            }

            const cell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "table-actions";

            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn btn-secondary btn-sm";
            edit.textContent = "Sửa";
            edit.disabled = busy;
            edit.addEventListener("click", () => openEditor(item));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn btn-danger btn-sm";
            remove.textContent = "Xóa";
            remove.disabled = busy;
            remove.addEventListener("click", () => deleteClass(item));

            actions.append(edit, remove);
            cell.appendChild(actions);
            row.appendChild(cell);
            fragment.appendChild(row);
        }
        elements.classTableBody.replaceChildren(fragment);
    }

    async function fetchList(path) {
        const response = await apiRequest(path);
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error(`Response danh sách không hợp lệ: ${path}`);
        }
        return data;
    }

    async function loadClasses() {
        elements.classMessage.textContent = "Đang tải danh sách lớp.";
        showTableState("Đang tải dữ liệu.");
        try {
            const params = new URLSearchParams();
            for (const [key, select] of Object.entries(filters)) {
                if (select.value !== "") params.set(key, select.value);
            }
            const query = params.toString();
            const rows = await fetchList(
                query ? `/lop-hoc-phan/?${query}` : "/lop-hoc-phan/"
            );
            renderClasses(rows);
            elements.classMessage.textContent =
                `Đã tải ${rows.length} lớp theo bộ lọc. ` +
                "Sĩ số tối đa không phải số sinh viên đã đăng ký.";
            return true;
        } catch (error) {
            showTableState("Không tải được danh sách. Chọn Tải lại để thử lại.");
            elements.classMessage.textContent = `Lỗi tải lớp: ${error.message}`;
            return false;
        }
    }

    async function reloadAll() {
        if (busy) return;
        setBusy(true);
        referencesReady = false;
        elements.classMessage.textContent = "Đang tải danh mục và lớp học phần.";
        showTableState("Đang tải dữ liệu.");

        try {
            const results = await Promise.allSettled([
                fetchList("/mon-hoc/"),
                fetchList("/hoc-ky/"),
                fetchList("/giang-vien/")
            ]);
            const failed = results.find((result) => result.status === "rejected");
            if (failed) throw failed.reason;

            courses = results[0].value;
            semesters = results[1].value;
            teachers = results[2].value;
            populateSelects();
            referencesReady = true;
            await loadClasses();
        } catch (error) {
            showTableState("Chưa tải đủ danh mục. Chọn Tải lại để thử lại.");
            elements.classMessage.textContent =
                `Không tải được dữ liệu tham chiếu: ${error.message}`;
        } finally {
            setBusy(false);
        }
    }

    async function deleteClass(item) {
        if (busy) return;
        if (!window.confirm(
            `Xóa lớp "${item.ten_lop}" (${item.ma_lop_hoc_phan})?\n` +
            "Không thể xóa lớp đã có lịch học hoặc lịch sử đăng ký."
        )) return;

        setBusy(true);
        try {
            await apiRequest(
                `/lop-hoc-phan/${encodeURIComponent(item.ma_lop_hoc_phan)}`,
                { method: "DELETE" }
            );
        } catch (error) {
            elements.classMessage.textContent = `Không xóa được lớp: ${error.message}`;
            showToast(error.message, "error");
            setBusy(false);
            return;
        }

        try {
            if (editingClass?.ma_lop_hoc_phan === item.ma_lop_hoc_phan) {
                closeEditor();
            }
            showToast("Đã xóa lớp học phần.");
            if (!await loadClasses()) {
                elements.classMessage.textContent =
                    "Đã xóa lớp nhưng chưa tải lại được danh sách. " +
                    "Chọn Tải lại, không cần gửi lại thao tác xóa.";
            }
        } finally {
            setBusy(false);
        }
    }

    elements.classForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy || !referencesReady) return;
        setError("");
        if (!elements.classForm.reportValidity()) return;

        const capacity = Number(inputs.si_so_toi_da.value);
        if (!Number.isSafeInteger(capacity) || capacity <= 0) {
            setError("Sĩ số phải là số nguyên dương trong phạm vi biểu diễn chính xác của trình duyệt.");
            return;
        }

        const values = {
            ma_lop_hoc_phan: inputs.ma_lop_hoc_phan.value.trim(),
            ten_lop: inputs.ten_lop.value.trim(),
            ma_mon_hoc: inputs.ma_mon_hoc.value,
            ma_hoc_ky: inputs.ma_hoc_ky.value,
            ma_giao_vien: inputs.ma_giao_vien.value,
            si_so_toi_da: capacity
        };
        if (Object.values(values).some((value) => value === "")) {
            setError("Không được để trống hoặc chỉ nhập khoảng trắng.");
            return;
        }

        const isEdit = editingClass !== null;
        const payload = {};
        for (const [key, value] of Object.entries(values)) {
            if (isEdit && key === "ma_lop_hoc_phan") continue;
            if (!isEdit || value !== editingClass[key]) {
                payload[key] = value;
            }
        }
        if (isEdit && Object.keys(payload).length === 0) {
            setError("Chưa có thông tin thay đổi để cập nhật.");
            return;
        }

        const path = isEdit
            ? `/lop-hoc-phan/${encodeURIComponent(editingClass.ma_lop_hoc_phan)}`
            : "/lop-hoc-phan/";

        setBusy(true);
        elements.classSave.textContent = "Đang lưu.";
        try {
            await apiRequest(path, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            setError(error.message);
            showToast(error.message, "error");
            elements.classSave.textContent = isEdit ? "Cập nhật lớp" : "Lưu lớp";
            setBusy(false);
            return;
        }

        try {
            closeEditor();
            showToast(isEdit ? "Đã cập nhật lớp." : "Đã tạo lớp học phần.");
            if (!await loadClasses()) {
                elements.classMessage.textContent =
                    "Đã lưu lớp nhưng chưa tải lại được danh sách. " +
                    "Chọn Tải lại, không cần gửi lại thao tác lưu.";
            }
        } finally {
            elements.classSave.textContent = "Lưu lớp";
            setBusy(false);
        }
    });

    elements.classCreate.addEventListener("click", () => openEditor());
    elements.classCancel.addEventListener("click", () => {
        if (!busy) closeEditor();
    });
    elements.classReload.addEventListener("click", () => {
        void reloadAll();
    });

    for (const filter of Object.values(filters)) {
        filter.addEventListener("change", async () => {
            if (busy) return;
            setBusy(true);
            try {
                await loadClasses();
            } finally {
                setBusy(false);
            }
        });
    }

    document.querySelectorAll(
        '[data-section="classes"], [data-section-link="classes"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            if (!busy && elements.classEditor.hidden) {
                void reloadAll();
            }
        });
    });

    closeEditor();
    void reloadAll();
}

function initializeAdminSchedules() {
    const ids = [
        "adminScheduleClassFilter", "adminScheduleReload",
        "adminScheduleCreate", "adminScheduleMessage",
        "adminScheduleTableBody", "adminScheduleEditor",
        "adminScheduleFormTitle", "adminScheduleForm",
        "adminScheduleFields", "adminScheduleFormError",
        "adminScheduleCancel", "adminScheduleSave",
        "adminScheduleClass", "adminScheduleRoom",
        "adminScheduleDay", "adminScheduleStartTime",
        "adminScheduleEndTime", "adminScheduleStartDate",
        "adminScheduleEndDate"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc quản lý lịch: ${id}`);
            return;
        }
        el[id] = element;
    }

    const form = el.adminScheduleForm;
    if (form.dataset.initialized === "true") return;
    form.dataset.initialized = "true";

    const inputs = {
        ma_lop_hoc_phan: el.adminScheduleClass,
        phong_hoc: el.adminScheduleRoom,
        thu: el.adminScheduleDay,
        gio_bat_dau: el.adminScheduleStartTime,
        gio_ket_thuc: el.adminScheduleEndTime,
        ngay_ap_dung_tu: el.adminScheduleStartDate,
        ngay_ap_dung_den: el.adminScheduleEndDate
    };
    const filter = el.adminScheduleClassFilter;
    const body = el.adminScheduleTableBody;
    let busy = false;
    let classesReady = false;
    let editingId = null;

    function setError(text) {
        el.adminScheduleFormError.textContent = text;
        el.adminScheduleFormError.classList.toggle("visible", Boolean(text));
    }

    function setBusy(value) {
        busy = value;
        body.setAttribute("aria-busy", String(value));
        form.setAttribute("aria-busy", String(value));
        el.adminScheduleReload.disabled = value;
        filter.disabled = value || !classesReady;
        el.adminScheduleCreate.disabled =
            value || !classesReady || !filter.value;
        el.adminScheduleFields.disabled =
            value || !classesReady || el.adminScheduleEditor.hidden;
        body.querySelectorAll("button").forEach((button) => {
            button.disabled = value;
        });
    }

    function tableState(text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = 9;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        body.replaceChildren(row);
    }

    function fillClasses(select, rows, selected) {
        const fragment = document.createDocumentFragment();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Chọn lớp học phần";
        fragment.appendChild(placeholder);
        for (const row of rows) {
            const option = document.createElement("option");
            option.value = row.ma_lop_hoc_phan;
            option.textContent = `${row.ma_lop_hoc_phan} · ${row.ten_lop}`;
            fragment.appendChild(option);
        }
        select.replaceChildren(fragment);
        select.value = rows.some(
            (row) => row.ma_lop_hoc_phan === selected
        ) ? selected : "";
    }

    function timeForInput(value) {
        const text = String(value ?? "");
        return /^\d{2}:\d{2}:00$/.test(text) ? text.slice(0, 5) : text;
    }

    function closeEditor() {
        editingId = null;
        el.adminScheduleEditor.hidden = true;
        el.adminScheduleFields.disabled = true;
        form.reset();
        setError("");
    }

    function openEditor(item = null) {
        if (busy || !classesReady || !filter.value) return;
        form.reset();
        setError("");
        editingId = item ? item.ma_lich_hoc : null;

        for (const [key, input] of Object.entries(inputs)) {
            let value = item ? item[key] : "";
            if (key === "ma_lop_hoc_phan" && !item) value = filter.value;
            if (key === "gio_bat_dau" || key === "gio_ket_thuc") {
                value = timeForInput(value);
            }
            input.value = String(value ?? "");
        }

        el.adminScheduleFormTitle.textContent =
            item ? "Cập nhật lịch học" : "Thêm lịch học";
        el.adminScheduleSave.textContent =
            item ? "Cập nhật lịch" : "Lưu lịch";
        el.adminScheduleEditor.hidden = false;
        el.adminScheduleFields.disabled = false;
        el.adminScheduleEditor.scrollIntoView({
            behavior: "smooth", block: "start"
        });
        inputs.phong_hoc.focus();
    }

    function renderSchedules(rows) {
        if (rows.length === 0) {
            tableState("Lớp chưa có lịch học.");
            return;
        }
        const fragment = document.createDocumentFragment();
        for (const item of rows) {
            const row = document.createElement("tr");
            const day = item.thu === 8 ? "Chủ nhật" : `Thứ ${item.thu}`;
            const values = [
                item.ma_lich_hoc, item.ma_lop_hoc_phan,
                item.phong_hoc, day,
                timeForInput(item.gio_bat_dau),
                timeForInput(item.gio_ket_thuc),
                item.ngay_ap_dung_tu, item.ngay_ap_dung_den
            ];
            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = String(value ?? "");
                row.appendChild(cell);
            }

            const cell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "table-actions";
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn btn-secondary btn-sm";
            edit.textContent = "Sửa";
            edit.disabled = busy;
            edit.addEventListener("click", () => openEditor(item));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn btn-danger btn-sm";
            remove.textContent = "Xóa";
            remove.disabled = busy;
            remove.addEventListener("click", () => deleteSchedule(item));

            actions.append(edit, remove);
            cell.appendChild(actions);
            row.appendChild(cell);
            fragment.appendChild(row);
        }
        body.replaceChildren(fragment);
    }

    async function loadSchedules() {
        if (!filter.value) {
            tableState("Chọn lớp học phần để xem lịch.");
            el.adminScheduleMessage.textContent =
                "Chọn lớp để xem lịch học.";
            return true;
        }

        tableState("Đang tải lịch học.");
        el.adminScheduleMessage.textContent = "Đang tải lịch học.";
        try {
            const params = new URLSearchParams({
                ma_lop_hoc_phan: filter.value
            });
            const response = await apiRequest(`/lich-hoc/?${params}`);
            const rows = await response.json();
            if (!Array.isArray(rows)) {
                throw new Error("Response danh sách lịch không hợp lệ.");
            }
            renderSchedules(rows);
            el.adminScheduleMessage.textContent =
                `Đã tải ${rows.length} lịch của lớp ${filter.value}.`;
            return true;
        } catch (error) {
            tableState("Không tải được lịch. Chọn Tải lại lịch để thử lại.");
            el.adminScheduleMessage.textContent = error.message;
            return false;
        }
    }

    async function reloadAll() {
        if (busy) return;
        setBusy(true);
        classesReady = false;
        el.adminScheduleMessage.textContent = "Đang tải danh sách lớp.";
        tableState("Đang tải dữ liệu.");

        try {
            const response = await apiRequest("/lop-hoc-phan/");
            const rows = await response.json();
            if (!Array.isArray(rows)) {
                throw new Error("Response danh sách lớp không hợp lệ.");
            }
            const selectedClass = filter.value;
            const editorClass = inputs.ma_lop_hoc_phan.value;
            fillClasses(filter, rows, selectedClass);
            fillClasses(inputs.ma_lop_hoc_phan, rows, editorClass);
            classesReady = true;
            await loadSchedules();
            if (rows.length === 0) {
                el.adminScheduleMessage.textContent =
                    "Chưa có lớp học phần. Tạo lớp trước khi cấu hình lịch.";
            }
        } catch (error) {
            tableState("Không tải được danh sách lớp.");
            el.adminScheduleMessage.textContent = error.message;
        } finally {
            setBusy(false);
        }
    }

    async function refreshAfterWrite(successText) {
        showToast(successText);
        const loaded = await loadSchedules();
        if (!loaded) {
            el.adminScheduleMessage.textContent =
                `${successText} Nhưng chưa tải lại được danh sách. ` +
                "Chọn Tải lại lịch; không gửi lại thao tác ghi.";
        }
    }

    async function deleteSchedule(item) {
        if (busy) return;
        if (!window.confirm(
            `Xóa lịch ${item.ma_lich_hoc} của lớp ${item.ma_lop_hoc_phan}?\n` +
            "Backend sẽ từ chối nếu đây là lịch cuối của lớp " +
            "đang có sinh viên đăng ký hoạt động."
        )) return;

        setBusy(true);
        try {
            await apiRequest(
                `/lich-hoc/${encodeURIComponent(item.ma_lich_hoc)}`,
                { method: "DELETE" }
            );
        } catch (error) {
            el.adminScheduleMessage.textContent = error.message;
            showToast(error.message, "error");
            setBusy(false);
            return;
        }

        try {
            if (editingId === item.ma_lich_hoc) closeEditor();
            await refreshAfterWrite("Đã xóa lịch học.");
        } finally {
            setBusy(false);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy || !classesReady) return;
        setError("");
        if (!form.reportValidity()) return;

        const payload = {
            ma_lop_hoc_phan: inputs.ma_lop_hoc_phan.value,
            phong_hoc: inputs.phong_hoc.value.trim(),
            thu: Number(inputs.thu.value),
            gio_bat_dau: timeForInput(inputs.gio_bat_dau.value),
            gio_ket_thuc: timeForInput(inputs.gio_ket_thuc.value),
            ngay_ap_dung_tu: inputs.ngay_ap_dung_tu.value,
            ngay_ap_dung_den: inputs.ngay_ap_dung_den.value
        };

        if (
            !payload.ma_lop_hoc_phan || !payload.phong_hoc ||
            !payload.ngay_ap_dung_tu || !payload.ngay_ap_dung_den
        ) {
            setError("Vui lòng nhập đầy đủ thông tin, không chỉ khoảng trắng.");
            return;
        }
        if (!Number.isInteger(payload.thu) || payload.thu < 2 || payload.thu > 8) {
            setError("Thứ phải nằm trong khoảng từ 2 đến 8.");
            return;
        }
        const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
        if (
            !timePattern.test(payload.gio_bat_dau) ||
            !timePattern.test(payload.gio_ket_thuc)
        ) {
            setError("Giờ học phải có định dạng HH:MM, không có giây lẻ.");
            return;
        }

        const isEdit = editingId !== null;
        const path = isEdit
            ? `/lich-hoc/${encodeURIComponent(editingId)}`
            : "/lich-hoc/";

        setBusy(true);
        el.adminScheduleSave.textContent = "Đang lưu.";
        try {
            await apiRequest(path, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            setError(error.message);
            showToast(error.message, "error");
            el.adminScheduleSave.textContent =
                isEdit ? "Cập nhật lịch" : "Lưu lịch";
            setBusy(false);
            return;
        }

        try {
            filter.value = payload.ma_lop_hoc_phan;
            closeEditor();
            await refreshAfterWrite(
                isEdit ? "Đã cập nhật lịch học." : "Đã tạo lịch học."
            );
        } finally {
            el.adminScheduleSave.textContent = "Lưu lịch";
            setBusy(false);
        }
    });

    el.adminScheduleCreate.addEventListener("click", () => openEditor());
    el.adminScheduleCancel.addEventListener("click", () => {
        if (!busy) closeEditor();
    });
    el.adminScheduleReload.addEventListener("click", () => {
        void reloadAll();
    });
    filter.addEventListener("change", async () => {
        if (busy) return;
        closeEditor();
        setBusy(true);
        try {
            await loadSchedules();
        } finally {
            setBusy(false);
        }
    });

    document.querySelectorAll(
        '[data-section="classes"], [data-section-link="classes"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            if (!busy && el.adminScheduleEditor.hidden) {
                void reloadAll();
            }
        });
    });

    closeEditor();
    void reloadAll();
}

function initializeAdminCourses() {
    const ids = [
        "adminCourseSearch", "adminCourseReload", "adminCourseCreate",
        "adminCourseMessage", "adminCourseTableBody", "adminCourseEditor",
        "adminCourseFormTitle", "adminCourseForm", "adminCourseFields",
        "adminCourseFormError", "adminCourseCancel", "adminCourseSave",
        "adminCourseId", "adminCourseName", "adminCourseCredits",
        "adminCourseDescription"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc quản lý môn học: ${id}`);
            return;
        }
        el[id] = element;
    }

    const form = el.adminCourseForm;
    if (form.dataset.initialized === "true") return;
    form.dataset.initialized = "true";

    let courses = [];
    let editingCourse = null;
    let busy = false;
    let loaded = false;

    function setError(text) {
        el.adminCourseFormError.textContent = text;
        el.adminCourseFormError.classList.toggle("visible", Boolean(text));
    }

    function setBusy(value) {
        busy = value;
        form.setAttribute("aria-busy", String(value));
        el.adminCourseTableBody.setAttribute("aria-busy", String(value));
        el.adminCourseReload.disabled = value;
        el.adminCourseCreate.disabled = value;
        el.adminCourseSearch.disabled = value || !loaded;
        el.adminCourseFields.disabled =
            value || el.adminCourseEditor.hidden;

        el.adminCourseTableBody.querySelectorAll("button").forEach((button) => {
            button.disabled = value;
        });
    }

    function tableState(text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = 5;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        el.adminCourseTableBody.replaceChildren(row);
    }

    function closeEditor() {
        editingCourse = null;
        el.adminCourseEditor.hidden = true;
        el.adminCourseFields.disabled = true;
        form.reset();
        el.adminCourseId.readOnly = false;
        setError("");
    }

    function openEditor(item = null) {
        if (busy) return;
        form.reset();
        setError("");
        editingCourse = item ? { ...item } : null;

        el.adminCourseId.value = item?.ma_mon_hoc ?? "";
        el.adminCourseId.readOnly = Boolean(item);
        el.adminCourseName.value = item?.ten_mon_hoc ?? "";
        el.adminCourseCredits.value =
            item ? String(item.so_tin_chi) : "";
        el.adminCourseDescription.value = item?.mo_ta ?? "";

        el.adminCourseFormTitle.textContent =
            item ? "Cập nhật môn học" : "Thêm môn học";
        el.adminCourseSave.textContent =
            item ? "Cập nhật môn học" : "Lưu môn học";
        el.adminCourseEditor.hidden = false;
        el.adminCourseFields.disabled = false;
        el.adminCourseEditor.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        (item ? el.adminCourseName : el.adminCourseId).focus();
    }

    function renderCourses() {
        const keyword = el.adminCourseSearch.value.trim().toLowerCase();
        const filtered = courses.filter((item) => {
            return String(item.ma_mon_hoc).toLowerCase().includes(keyword) ||
                String(item.ten_mon_hoc).toLowerCase().includes(keyword);
        });

        el.adminCourseMessage.textContent =
            `Hiển thị ${filtered.length} / ${courses.length} môn học.`;

        if (filtered.length === 0) {
            tableState(
                courses.length === 0
                    ? "Chưa có môn học. Chọn Thêm môn học để tạo mới."
                    : "Không tìm thấy môn học phù hợp."
            );
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of filtered) {
            const row = document.createElement("tr");
            const values = [
                item.ma_mon_hoc,
                item.ten_mon_hoc,
                item.so_tin_chi,
                item.mo_ta ?? "—"
            ];

            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.appendChild(cell);
            }

            const cell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "table-actions";

            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn btn-secondary btn-sm";
            edit.textContent = "Sửa";
            edit.disabled = busy;
            edit.addEventListener("click", () => openEditor(item));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn btn-danger btn-sm";
            remove.textContent = "Xóa";
            remove.disabled = busy;
            remove.addEventListener("click", () => deleteCourse(item));

            actions.append(edit, remove);
            cell.appendChild(actions);
            row.appendChild(cell);
            fragment.appendChild(row);
        }
        el.adminCourseTableBody.replaceChildren(fragment);
    }

    async function loadCourses() {
        el.adminCourseMessage.textContent = "Đang tải danh sách môn học.";
        tableState("Đang tải dữ liệu.");

        try {
            const response = await apiRequest("/mon-hoc/");
            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error("Response danh sách môn học không hợp lệ.");
            }
            courses = data;
            loaded = true;
            renderCourses();
            return true;
        } catch (error) {
            courses = [];
            loaded = false;
            tableState("Không tải được danh sách. Chọn Tải lại để thử lại.");
            el.adminCourseMessage.textContent =
                `Lỗi tải môn học: ${error.message}`;
            return false;
        }
    }

    async function reloadCourses() {
        if (busy) return;
        setBusy(true);
        try {
            await loadCourses();
        } finally {
            setBusy(false);
        }
    }

    async function refreshAfterWrite(text) {
        showToast(text);
        if (!await loadCourses()) {
            el.adminCourseMessage.textContent =
                `${text} Nhưng chưa tải lại được danh sách. ` +
                "Chọn Tải lại; không gửi lại thao tác ghi.";
        }
        void loadAdminStats();
    }

    async function deleteCourse(item) {
        if (busy) return;
        if (!window.confirm(
            `Xóa môn "${item.ten_mon_hoc}" (${item.ma_mon_hoc})?\n` +
            "Không thể xóa môn học đã có lớp học phần."
        )) return;

        setBusy(true);
        try {
            await apiRequest(
                `/mon-hoc/${encodeURIComponent(item.ma_mon_hoc)}`,
                { method: "DELETE" }
            );
        } catch (error) {
            el.adminCourseMessage.textContent =
                `Không xóa được môn học: ${error.message}`;
            showToast(error.message, "error");
            setBusy(false);
            return;
        }

        try {
            if (editingCourse?.ma_mon_hoc === item.ma_mon_hoc) {
                closeEditor();
            }
            await refreshAfterWrite("Đã xóa môn học.");
        } finally {
            setBusy(false);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy) return;
        setError("");
        if (!form.reportValidity()) return;

        const id = el.adminCourseId.value.trim();
        const name = el.adminCourseName.value.trim();
        const credits = Number(el.adminCourseCredits.value);
        const description = el.adminCourseDescription.value;

        if (!id || !name) {
            setError("Mã và tên môn học không được rỗng hoặc chỉ có khoảng trắng.");
            return;
        }
        if (!Number.isSafeInteger(credits) || credits <= 0) {
            setError(
                "Tín chỉ phải là số nguyên dương trong phạm vi " +
                "biểu diễn chính xác của trình duyệt."
            );
            return;
        }

        const isEdit = editingCourse !== null;
        const payload = {};

        if (!isEdit) {
            payload.ma_mon_hoc = id;
            payload.ten_mon_hoc = name;
            payload.so_tin_chi = credits;
            payload.mo_ta = description === "" ? null : description;
        } else {
            if (name !== editingCourse.ten_mon_hoc) {
                payload.ten_mon_hoc = name;
            }
            if (credits !== editingCourse.so_tin_chi) {
                payload.so_tin_chi = credits;
            }
            if (description !== (editingCourse.mo_ta ?? "")) {
                payload.mo_ta = description === "" ? null : description;
            }
        }

        if (isEdit && Object.keys(payload).length === 0) {
            setError("Chưa có thông tin thay đổi để cập nhật.");
            return;
        }

        const path = isEdit
            ? `/mon-hoc/${encodeURIComponent(editingCourse.ma_mon_hoc)}`
            : "/mon-hoc/";

        setBusy(true);
        el.adminCourseSave.textContent = "Đang lưu.";

        try {
            await apiRequest(path, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            setError(error.message);
            showToast(error.message, "error");
            el.adminCourseSave.textContent =
                isEdit ? "Cập nhật môn học" : "Lưu môn học";
            setBusy(false);
            return;
        }

        try {
            closeEditor();
            await refreshAfterWrite(
                isEdit ? "Đã cập nhật môn học." : "Đã tạo môn học."
            );
        } finally {
            el.adminCourseSave.textContent = "Lưu môn học";
            setBusy(false);
        }
    });

    el.adminCourseCreate.addEventListener("click", () => openEditor());
    el.adminCourseCancel.addEventListener("click", () => {
        if (!busy) closeEditor();
    });
    el.adminCourseReload.addEventListener("click", () => {
        void reloadCourses();
    });
    el.adminCourseSearch.addEventListener("input", () => {
        if (!busy && loaded) renderCourses();
    });

    document.querySelectorAll(
        '[data-section="courses"], [data-section-link="courses"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            if (!busy && el.adminCourseEditor.hidden) {
                void reloadCourses();
            }
        });
    });

    closeEditor();
    void reloadCourses();
}

function initializeAdminTeachers() {
    const ids = [
        "teacherSearch", "teacherTableBody", "adminTeacherReload",
        "adminTeacherCreate", "adminTeacherMessage", "adminTeacherEditor",
        "adminTeacherFormTitle", "adminTeacherForm", "adminTeacherFields",
        "adminTeacherFormError", "adminTeacherCancel", "adminTeacherSave",
        "adminTeacherId", "adminTeacherName", "adminTeacherEmail",
        "adminTeacherPhone", "adminTeacherSpecialty", "adminTeacherStatus",
        "adminTeacherAccountFields", "adminTeacherUsername",
        "adminTeacherPassword"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc quản lý giảng viên: ${id}`);
            return;
        }
        el[id] = element;
    }

    const form = el.adminTeacherForm;
    if (form.dataset.initialized === "true") return;
    form.dataset.initialized = "true";

    const headerRow = el.teacherTableBody.closest("table")?.querySelector("thead tr");
    if (headerRow && !headerRow.querySelector("[data-teacher-actions]")) {
        const th = document.createElement("th");
        th.scope = "col";
        th.dataset.teacherActions = "true";
        th.textContent = "Thao tác";
        headerRow.appendChild(th);
    }

    const optionalKeys = ["email", "so_dien_thoai", "chuyen_mon"];
    let teachers = [];
    let editingTeacher = null;
    let busy = false;
    let loaded = false;

    function setError(text) {
        el.adminTeacherFormError.textContent = text;
        el.adminTeacherFormError.classList.toggle("visible", Boolean(text));
    }

    function setAccountFieldsEnabled(enabled) {
        el.adminTeacherAccountFields.hidden = !enabled;
        el.adminTeacherUsername.disabled = !enabled;
        el.adminTeacherPassword.disabled = !enabled;
    }

    function setBusy(value) {
        busy = value;
        form.setAttribute("aria-busy", String(value));
        el.teacherTableBody.setAttribute("aria-busy", String(value));
        el.adminTeacherReload.disabled = value;
        el.adminTeacherCreate.disabled = value;
        el.teacherSearch.disabled = value || !loaded;
        el.adminTeacherFields.disabled = value || el.adminTeacherEditor.hidden;
        el.teacherTableBody.querySelectorAll("button").forEach((button) => {
            button.disabled = value;
        });
    }

    function tableState(text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = 7;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        el.teacherTableBody.replaceChildren(row);
    }

    function closeEditor() {
        editingTeacher = null;
        el.adminTeacherEditor.hidden = true;
        el.adminTeacherFields.disabled = true;
        form.reset();
        el.adminTeacherId.readOnly = false;
        setAccountFieldsEnabled(true);
        setError("");
    }

    function openEditor(item = null) {
        if (busy) return;
        form.reset();
        setError("");
        editingTeacher = item ? { ...item } : null;

        el.adminTeacherId.value = item?.ma_giao_vien ?? "";
        el.adminTeacherId.readOnly = Boolean(item);
        el.adminTeacherName.value = item?.ho_ten ?? "";
        el.adminTeacherEmail.value = item?.email ?? "";
        el.adminTeacherPhone.value = item?.so_dien_thoai ?? "";
        el.adminTeacherSpecialty.value = item?.chuyen_mon ?? "";
        el.adminTeacherStatus.value = item?.trang_thai ?? "DANG_CONG_TAC";
        setAccountFieldsEnabled(!item);

        el.adminTeacherFormTitle.textContent =
            item ? "Cập nhật giảng viên" : "Thêm giảng viên";
        el.adminTeacherSave.textContent =
            item ? "Cập nhật giảng viên" : "Lưu giảng viên";
        el.adminTeacherEditor.hidden = false;
        el.adminTeacherFields.disabled = false;
        el.adminTeacherEditor.scrollIntoView({ behavior: "smooth", block: "start" });
        (item ? el.adminTeacherName : el.adminTeacherId).focus();
    }

    function renderTeachers() {
        const keyword = el.teacherSearch.value.trim().toLowerCase();
        const filtered = teachers.filter((item) =>
            String(item.ma_giao_vien).toLowerCase().includes(keyword) ||
            String(item.ho_ten).toLowerCase().includes(keyword)
        );
        el.adminTeacherMessage.textContent =
            `Hiển thị ${filtered.length} / ${teachers.length} giảng viên.`;

        if (filtered.length === 0) {
            tableState(
                teachers.length === 0
                    ? "Chưa có giảng viên. Chọn Thêm giảng viên để tạo mới."
                    : "Không tìm thấy giảng viên phù hợp."
            );
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of filtered) {
            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.className = "cell-title";
            idCell.textContent = item.ma_giao_vien;
            row.appendChild(idCell);

            const nameCell = document.createElement("td");
            const name = document.createElement("span");
            name.className = "cell-title";
            name.textContent = item.ho_ten;
            const account = document.createElement("span");
            account.className = "cell-subtitle";
            account.textContent = `Mã ND: ${item.ma_nguoi_dung || "—"}`;
            nameCell.append(name, account);
            row.appendChild(nameCell);

            for (const value of [
                item.email || "—",
                item.so_dien_thoai || "—",
                item.chuyen_mon || "Chưa cập nhật"
            ]) {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.appendChild(cell);
            }

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");
            badge.className = item.trang_thai === "DANG_CONG_TAC"
                ? "badge success" : "badge neutral";
            badge.textContent = statusLabels[item.trang_thai] || item.trang_thai;
            statusCell.appendChild(badge);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "table-actions";

            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn btn-secondary btn-sm";
            edit.textContent = "Sửa";
            edit.disabled = busy;
            edit.addEventListener("click", () => openEditor(item));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn btn-danger btn-sm";
            remove.textContent = "Xóa";
            remove.disabled = busy;
            remove.addEventListener("click", () => deleteTeacher(item));

            actions.append(edit, remove);
            actionCell.appendChild(actions);
            row.appendChild(actionCell);
            fragment.appendChild(row);
        }
        el.teacherTableBody.replaceChildren(fragment);
    }

    async function loadTeachers() {
        el.adminTeacherMessage.textContent = "Đang tải danh sách giảng viên.";
        tableState("Đang tải dữ liệu.");
        try {
            const response = await apiRequest("/giang-vien/");
            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error("Response danh sách giảng viên không hợp lệ.");
            }
            teachers = data;
            loaded = true;
            renderTeachers();
            return true;
        } catch (error) {
            teachers = [];
            loaded = false;
            tableState("Không tải được danh sách. Chọn Tải lại để thử lại.");
            el.adminTeacherMessage.textContent = `Lỗi tải giảng viên: ${error.message}`;
            return false;
        }
    }

    async function reloadTeachers() {
        if (busy) return;
        setBusy(true);
        try {
            await loadTeachers();
        } finally {
            setBusy(false);
        }
    }

    async function refreshAfterWrite(text) {
        showToast(text);
        if (!await loadTeachers()) {
            el.adminTeacherMessage.textContent =
                `${text} Nhưng chưa tải lại được danh sách. ` +
                "Chọn Tải lại; không gửi lại thao tác ghi.";
        }
        void loadAdminStats();
    }

    async function deleteTeacher(item) {
        if (busy) return;
        if (!window.confirm(
            `Xóa hồ sơ giảng viên "${item.ho_ten}" (${item.ma_giao_vien})?\n` +
            "Tài khoản liên kết được giữ lại. Giảng viên đang được lớp " +
            "tham chiếu sẽ không thể xóa."
        )) return;

        setBusy(true);
        try {
            await apiRequest(
                `/giang-vien/${encodeURIComponent(item.ma_giao_vien)}`,
                { method: "DELETE" }
            );
        } catch (error) {
            el.adminTeacherMessage.textContent = `Không xóa được giảng viên: ${error.message}`;
            showToast(error.message, "error");
            setBusy(false);
            return;
        }

        try {
            if (editingTeacher?.ma_giao_vien === item.ma_giao_vien) closeEditor();
            await refreshAfterWrite("Đã xóa hồ sơ giảng viên.");
        } finally {
            setBusy(false);
        }
    }

    function optionalValue(input) {
        const value = input.value.trim();
        return value === "" ? null : value;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy) return;
        setError("");
        if (!form.reportValidity()) return;

        const values = {
            ho_ten: el.adminTeacherName.value.trim(),
            email: optionalValue(el.adminTeacherEmail),
            so_dien_thoai: optionalValue(el.adminTeacherPhone),
            chuyen_mon: optionalValue(el.adminTeacherSpecialty),
            trang_thai: el.adminTeacherStatus.value
        };
        if (!values.ho_ten) {
            setError("Họ tên không được rỗng hoặc chỉ có khoảng trắng.");
            return;
        }

        const isEdit = editingTeacher !== null;
        let payload;

        if (!isEdit) {
            const id = el.adminTeacherId.value.trim();
            const username = el.adminTeacherUsername.value.trim();
            const password = el.adminTeacherPassword.value;
            if (!id || !username) {
                setError("Mã giảng viên và tên đăng nhập không được rỗng.");
                return;
            }
            if (password.length < 8 || password.length > 1024) {
                setError("Mật khẩu ban đầu phải từ 8 đến 1024 ký tự.");
                return;
            }
            payload = {
                ma_giao_vien: id,
                ten_dang_nhap: username,
                mat_khau: password,
                ...values
            };
        } else {
            payload = {};
            if (values.ho_ten !== editingTeacher.ho_ten) payload.ho_ten = values.ho_ten;
            if (values.trang_thai !== editingTeacher.trang_thai) {
                payload.trang_thai = values.trang_thai;
            }
            for (const key of optionalKeys) {
                if (values[key] !== (editingTeacher[key] ?? null)) {
                    payload[key] = values[key];
                }
            }
            if (Object.keys(payload).length === 0) {
                setError("Chưa có thông tin thay đổi để cập nhật.");
                return;
            }
        }

        const path = isEdit
            ? `/giang-vien/${encodeURIComponent(editingTeacher.ma_giao_vien)}`
            : "/giang-vien/";

        setBusy(true);
        el.adminTeacherSave.textContent = "Đang lưu.";
        try {
            await apiRequest(path, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            setError(error.message);
            showToast(error.message, "error");
            el.adminTeacherSave.textContent =
                isEdit ? "Cập nhật giảng viên" : "Lưu giảng viên";
            setBusy(false);
            return;
        } finally {
            el.adminTeacherPassword.value = "";
        }

        try {
            closeEditor();
            await refreshAfterWrite(
                isEdit ? "Đã cập nhật giảng viên." : "Đã tạo tài khoản và hồ sơ giảng viên."
            );
        } finally {
            el.adminTeacherSave.textContent = "Lưu giảng viên";
            setBusy(false);
        }
    });

    el.adminTeacherCreate.addEventListener("click", () => openEditor());
    el.adminTeacherCancel.addEventListener("click", () => {
        if (!busy) closeEditor();
    });
    el.adminTeacherReload.addEventListener("click", () => {
        void reloadTeachers();
    });
    el.teacherSearch.addEventListener("input", () => {
        if (!busy && loaded) renderTeachers();
    });

    document.querySelectorAll(
        '[data-section="teachers"], [data-section-link="teachers"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            if (!busy && el.adminTeacherEditor.hidden) void reloadTeachers();
        });
    });

    closeEditor();
    void reloadTeachers();
}

function initializeAdminAccounts() {
    const ids = [
        "adminAccountSearch", "adminAccountRoleFilter",
        "adminAccountStatusFilter", "adminAccountReload",
        "adminAccountMessage", "adminAccountTableBody",
        "adminAccountResetEditor", "adminAccountResetTarget",
        "adminAccountResetForm", "adminAccountResetFields",
        "adminAccountResetPassword", "adminAccountResetConfirm",
        "adminAccountResetError", "adminAccountResetCancel",
        "adminAccountResetSave"
    ];
    const el = {};

    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc quản lý tài khoản: ${id}`);
            return;
        }
        el[id] = element;
    }

    const form = el.adminAccountResetForm;
    if (form.dataset.initialized === "true") return;
    form.dataset.initialized = "true";

    const roleLabels = {
        ADMIN: "Giáo vụ (ADMIN)",
        QUAN_LY: "Giáo vụ (QUAN_LY)",
        GIAO_VIEN: "Giảng viên",
        SINH_VIEN: "Sinh viên"
    };

    let accounts = [];
    let selectedAccount = null;
    let busy = false;
    let loaded = false;

    function setError(text) {
        el.adminAccountResetError.textContent = text;
        el.adminAccountResetError.classList.toggle(
            "visible", Boolean(text)
        );
    }

    function setBusy(value) {
        busy = value;
        form.setAttribute("aria-busy", String(value));
        el.adminAccountTableBody.setAttribute(
            "aria-busy", String(value)
        );

        el.adminAccountReload.disabled = value;
        el.adminAccountSearch.disabled = value || !loaded;
        el.adminAccountRoleFilter.disabled = value || !loaded;
        el.adminAccountStatusFilter.disabled = value || !loaded;
        el.adminAccountResetFields.disabled =
            value || el.adminAccountResetEditor.hidden;

        el.adminAccountTableBody
            .querySelectorAll("button")
            .forEach((button) => {
                button.disabled =
                    value || button.dataset.self === "true";
            });
    }

    function tableState(text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");

        cell.colSpan = 6;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        el.adminAccountTableBody.replaceChildren(row);
    }

    function closeEditor() {
        selectedAccount = null;
        form.reset();
        el.adminAccountResetConfirm.setCustomValidity("");
        setError("");
        el.adminAccountResetEditor.hidden = true;
        el.adminAccountResetFields.disabled = true;
        el.adminAccountResetTarget.textContent =
            "Chưa chọn tài khoản.";
    }

    function openEditor(account) {
        if (busy) return;

        if (
            account.ma_nguoi_dung ===
            readCurrentUser()?.ma_nguoi_dung
        ) {
            showToast(
                "Dùng chức năng Đổi mật khẩu cho tài khoản của bạn.",
                "error"
            );
            return;
        }

        closeEditor();
        selectedAccount = { ...account };
        el.adminAccountResetTarget.textContent =
            `${account.ten_dang_nhap} (${account.ma_nguoi_dung})`;
        el.adminAccountResetEditor.hidden = false;
        el.adminAccountResetFields.disabled = false;
        el.adminAccountResetEditor.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        el.adminAccountResetPassword.focus();
    }

    function populateStatusFilter() {
        const select = el.adminAccountStatusFilter;
        const previous = select.value;
        const values = [...new Set(
            accounts.map((account) => account.trang_thai)
        )].sort();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Tất cả trạng thái";
        select.replaceChildren(placeholder);

        for (const value of values) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value === "HOAT_DONG"
                ? "Hoạt động"
                : value === "BI_KHOA" ? "Bị khóa" : value;
            select.appendChild(option);
        }

        select.value = values.includes(previous) ? previous : "";
    }

    function renderAccounts() {
        const keyword = el.adminAccountSearch.value
            .trim().toLowerCase();
        const role = el.adminAccountRoleFilter.value;
        const status = el.adminAccountStatusFilter.value;
        const ownId = readCurrentUser()?.ma_nguoi_dung;

        const filtered = accounts.filter((account) => {
            const matchesText =
                String(account.ma_nguoi_dung)
                    .toLowerCase().includes(keyword) ||
                String(account.ten_dang_nhap)
                    .toLowerCase().includes(keyword);

            return matchesText &&
                (!role || account.vai_tro === role) &&
                (!status || account.trang_thai === status);
        });

        el.adminAccountMessage.textContent =
            `Hiển thị ${filtered.length} / ${accounts.length} tài khoản.`;

        if (filtered.length === 0) {
            tableState("Không có tài khoản phù hợp.");
            return;
        }

        const fragment = document.createDocumentFragment();

        for (const account of filtered) {
            const row = document.createElement("tr");
            const values = [
                account.ma_nguoi_dung,
                account.ten_dang_nhap,
                account.email ?? "—",
                roleLabels[account.vai_tro] || account.vai_tro,
                account.trang_thai === "HOAT_DONG"
                    ? "Hoạt động"
                    : account.trang_thai === "BI_KHOA"
                        ? "Bị khóa"
                        : account.trang_thai
            ];

            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = String(value ?? "—");
                row.appendChild(cell);
            }

            const actionCell = document.createElement("td");
            const button = document.createElement("button");
            const isSelf = account.ma_nguoi_dung === ownId;

            button.type = "button";
            button.className = "btn btn-secondary btn-sm";
            button.dataset.self = String(isSelf);
            button.textContent = isSelf
                ? "Tài khoản của bạn"
                : "Đặt lại mật khẩu";
            button.disabled = busy || isSelf;

            if (isSelf) {
                button.title =
                    "Dùng nút Đổi mật khẩu trên sidebar.";
            }

            button.addEventListener("click", () => {
                openEditor(account);
            });

            const actions = document.createElement("div");
            actions.className = "table-actions";
            actions.appendChild(button);

            if (
                account.trang_thai === "HOAT_DONG" ||
                account.trang_thai === "BI_KHOA"
            ) {
                const statusButton = document.createElement("button");
                const isLocked = account.trang_thai === "BI_KHOA";

                statusButton.type = "button";
                statusButton.className = isLocked
                    ? "btn btn-secondary btn-sm"
                    : "btn btn-danger btn-sm";
                statusButton.textContent = isLocked ? "Mở khóa" : "Khóa";
                statusButton.dataset.self = String(isSelf);
                statusButton.disabled = busy || isSelf;

                if (isSelf) {
                    statusButton.title =
                        "Không được tự khóa tài khoản của mình.";
                }

                statusButton.addEventListener("click", () => {
                    void changeAccountStatus(account);
                });

                actions.appendChild(statusButton);
            }

            actionCell.appendChild(actions);
            row.appendChild(actionCell);
            fragment.appendChild(row);
        }

        el.adminAccountTableBody.replaceChildren(fragment);
    }
    async function changeAccountStatus(account) {
        if (busy) return;

        if (
            account.ma_nguoi_dung ===
            readCurrentUser()?.ma_nguoi_dung
        ) {
            showToast("Không được tự khóa tài khoản của mình.", "error");
            return;
        }

        const activate = account.trang_thai === "BI_KHOA";
        const action = activate ? "Mở khóa" : "Khóa";

        if (!window.confirm(
            `${action} tài khoản "${account.ten_dang_nhap}"?` +
            (activate
                ? "\nNgười dùng cần đăng nhập lại."
                : "\nTất cả phiên của tài khoản sẽ bị thu hồi.")
        )) return;

        setBusy(true);
        let succeeded = false;

        try {
            await apiRequest(
                `/tai-khoan/${encodeURIComponent(account.ma_nguoi_dung)}` +
                "/trang-thai",
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        hoat_dong: activate
                    })
                }
            );
            succeeded = true;
        } catch (error) {
            el.adminAccountMessage.textContent = error.message;
            showToast(error.message, "error");
        } finally {
            setBusy(false);
        }

        if (succeeded) {
            showToast(
                `Đã ${activate ? "mở khóa" : "khóa"} tài khoản ` +
                account.ten_dang_nhap + "."
            );
            await reloadAccounts();
        }
    }

    async function reloadAccounts() {
        if (busy) return;

        closeEditor();
        setBusy(true);
        tableState("Đang tải tài khoản.");
        el.adminAccountMessage.textContent =
            "Đang tải danh sách tài khoản.";

        try {
            const response = await apiRequest("/tai-khoan/");
            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error(
                    "Response danh sách tài khoản không hợp lệ."
                );
            }

            accounts = data;
            loaded = true;
            populateStatusFilter();
            renderAccounts();
        } catch (error) {
            accounts = [];
            loaded = false;
            tableState(
                "Không tải được tài khoản. Chọn Tải lại để thử lại."
            );
            el.adminAccountMessage.textContent = error.message;
        } finally {
            setBusy(false);
        }
    }

    for (const input of [
        el.adminAccountResetPassword,
        el.adminAccountResetConfirm
    ]) {
        input.addEventListener("input", () => {
            el.adminAccountResetConfirm.setCustomValidity("");
        });
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy || !selectedAccount) return;

        setError("");
        el.adminAccountResetConfirm.setCustomValidity("");
        if (!form.reportValidity()) return;

        const password = el.adminAccountResetPassword.value;
        const confirmation = el.adminAccountResetConfirm.value;

        if (password !== confirmation) {
            el.adminAccountResetConfirm.setCustomValidity(
                "Mật khẩu nhập lại không khớp."
            );
            el.adminAccountResetConfirm.reportValidity();
            return;
        }

        const target = { ...selectedAccount };

        if (!window.confirm(
            `Đặt lại mật khẩu cho "${target.ten_dang_nhap}"?\n` +
            "Tất cả phiên của tài khoản này sẽ bị thu hồi."
        )) return;

        setBusy(true);
        el.adminAccountResetSave.textContent = "Đang lưu...";

        try {
            await apiRequest(
                `/tai-khoan/${encodeURIComponent(target.ma_nguoi_dung)}` +
                "/dat-lai-mat-khau",
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        mat_khau_moi: password
                    })
                }
            );

            closeEditor();
            el.adminAccountMessage.textContent =
                `Đã đặt lại mật khẩu cho ${target.ten_dang_nhap} ` +
                "và thu hồi các phiên đăng nhập.";
            showToast("Đã đặt lại mật khẩu.");
        } catch (error) {
            setError(error.message);
        } finally {
            el.adminAccountResetPassword.value = "";
            el.adminAccountResetConfirm.value = "";
            el.adminAccountResetSave.textContent =
                "Đặt lại mật khẩu";
            setBusy(false);
        }
    });

    el.adminAccountResetCancel.addEventListener("click", () => {
        if (!busy) closeEditor();
    });

    el.adminAccountReload.addEventListener("click", () => {
        void reloadAccounts();
    });

    el.adminAccountSearch.addEventListener("input", () => {
        if (!busy && loaded) renderAccounts();
    });

    for (const select of [
        el.adminAccountRoleFilter,
        el.adminAccountStatusFilter
    ]) {
        select.addEventListener("change", () => {
            if (!busy && loaded) renderAccounts();
        });
    }

    document.querySelectorAll(
        '[data-section="accounts"], [data-section-link="accounts"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            if (!busy && el.adminAccountResetEditor.hidden) {
                void reloadAccounts();
            }
        });
    });

    closeEditor();
    void reloadAccounts();
}

function initializeAdmin() {
    if (document.body.dataset.page !== "admin") return;

    const dateElement = document.getElementById("currentDate");
    if (dateElement) {
        dateElement.textContent = new Intl.DateTimeFormat("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh",
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }).format(new Date());
    }

    document.getElementById("studentSearch")?.addEventListener("input", renderAdminStudents);
    document.getElementById("studentStatus")?.addEventListener("change", renderAdminStudents);
        document.querySelectorAll(
        '[data-section="overview"], [data-section-link="overview"]'
    ).forEach((button) => {
        button.addEventListener("click", () => {
            void loadAdminStats();
        });
    });

    document.querySelector("[data-open-modal='studentModal']")?.addEventListener("click", () => {
        currentModalMode = "create";
        editingStudentId = null;

        document.getElementById("studentModalTitle").textContent = "Thêm sinh viên mới";
        const saveBtn = document.querySelector("#studentForm button[type='submit']");
        if (saveBtn) saveBtn.textContent = "Lưu sinh viên";

        const idInput = document.getElementById("studentId");
        idInput.disabled = false;
        document.getElementById("studentEmail").disabled = false;
        document.getElementById("studentUsername").disabled = false;
        document.getElementById("studentPassword").disabled = false;
        document.getElementById("studentUsername").required = true;
        document.getElementById("studentPassword").required = true;
        document.getElementById("studentForm")?.reset();
    });

    document.querySelectorAll("#studentModal [data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.getElementById("studentModal")?.classList.remove("open");
        });
    });

    const form = document.getElementById("studentForm");
    form?.addEventListener("submit", async (event) => {
        event.preventDefault();

        {
            const rawStatus = document.getElementById("newStudentStatus").value;
            const payload = {
                ho_ten: document.getElementById("studentName").value.trim(),
                ngay_sinh: document.getElementById("studentBirthday").value || null,
                so_dien_thoai: document.getElementById("studentPhone").value.trim(),
                trang_thai: statusMapToDb[rawStatus]
            };
            const isEdit = currentModalMode === "edit" && editingStudentId !== null;
            if (!isEdit) {
                payload.ma_sinh_vien = document.getElementById("studentId").value.trim();
                payload.ten_dang_nhap = document.getElementById("studentUsername").value.trim();
                payload.mat_khau = document.getElementById("studentPassword").value;
                payload.email = document.getElementById("studentEmail").value.trim() || null;
            }

            try {
                const res = await apiRequest(isEdit ? `/sinh-vien/${encodeURIComponent(editingStudentId)}` : "/sinh-vien/", {
                    method: isEdit ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) throw new Error("Cập nhật thất bại");

                showToast(isEdit ? "Cập nhật thông tin sinh viên thành công!" : "Đã tạo tài khoản và hồ sơ sinh viên!");
                document.getElementById("studentModal")?.classList.remove("open");
                loadAdminStats();
                loadAdminStudentTable();

            } catch (err) {
                console.error("Lỗi cập nhật sinh viên:", err);
                showToast(err.message, "error");
            }
        }
    });

    loadAdminStats();
    initializeAdminTeachers();
    loadAdminStudentTable();
    initializeAdminSemesters();
    initializeAdminClasses();
    initializeAdminSchedules();
    initializeAdminCourses();
    initializeAdminAccounts();

}

let refreshTeacherOverview = null;

function initializeTeacherOverview() {
    const ids = [
        "teacherTodayLabel", "teacherOverviewMessage", "teacherStatClasses",
        "teacherStatStudents", "teacherStatSessions", "teacherStatPending",
        "teacherTodayList", "teacherPendingList", "teacherGradeBadge"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc tổng quan giảng viên: ${id}`);
            return;
        }
        el[id] = element;
    }

    const weekdayNames = {
        2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư", 5: "Thứ Năm",
        6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ nhật"
    };
    let loading = false;
    let reloadPending = false;

    function vietnamToday() {
        const shifted = new Date(Date.now() + 7 * 60 * 60 * 1000);
        const day = shifted.getUTCDay();
        return { date: shifted.toISOString().slice(0, 10), thu: day === 0 ? 8 : day + 1 };
    }

    function listState(container, text) {
        const state = document.createElement("div");
        state.className = "empty-state";
        state.textContent = text;
        container.replaceChildren(state);
    }

    function listItem(icon, title, subtitle, badgeText, badgeClass) {
        const item = document.createElement("div");
        item.className = "list-item";
        const iconEl = document.createElement("span");
        iconEl.className = "list-icon";
        iconEl.textContent = icon;
        const copy = document.createElement("div");
        copy.className = "list-copy";
        const strong = document.createElement("strong");
        strong.textContent = title;
        const span = document.createElement("span");
        span.textContent = subtitle;
        copy.append(strong, span);
        const badge = document.createElement("span");
        badge.className = `badge ${badgeClass}`;
        badge.textContent = badgeText;
        item.append(iconEl, copy, badge);
        return item;
    }

    async function fetchList(path) {
        const response = await apiRequest(path);
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error(`Response danh sách không hợp lệ: ${path}`);
        return data;
    }

    async function load() {
        if (loading) {
            reloadPending = true;
            return;
        }
        loading = true;
        const today = vietnamToday();
        const [year, month, day] = today.date.split("-");
        el.teacherTodayLabel.textContent = `${weekdayNames[today.thu]}, ${day}/${month}/${year}`;
        el.teacherOverviewMessage.textContent = "Đang tải dữ liệu tổng quan.";

        try {
            const [classes, schedules, grades] = await Promise.all([
                fetchList("/lop-hoc-phan/"),
                fetchList("/lich-hoc/"),
                fetchList("/diem/")
            ]);
            const rosters = await Promise.all(classes.map((row) =>
                fetchList(`/lop-hoc-phan/${encodeURIComponent(row.ma_lop_hoc_phan)}/sinh-vien`)
            ));
            const gradeByRegistration = new Map(grades.map((row) => [row.ma_dang_ky, row]));

            let students = 0;
            let pending = 0;
            const pendingByClass = [];
            classes.forEach((lesson, index) => {
                const active = rosters[index].filter((row) => row.trang_thai === "DANG_KY");
                const missing = active.filter((row) => {
                    const grade = gradeByRegistration.get(row.ma_dang_ky);
                    return !grade || grade.diem_tong_ket === null || grade.diem_tong_ket === undefined;
                }).length;
                students += active.length;
                pending += missing;
                if (missing > 0) pendingByClass.push({ lesson, missing, total: active.length });
            });

            const current = schedules.filter((row) =>
                row.ngay_ap_dung_tu <= today.date && today.date <= row.ngay_ap_dung_den
            );
            const todayRows = current
                .filter((row) => row.thu === today.thu)
                .sort((a, b) => String(a.gio_bat_dau).localeCompare(String(b.gio_bat_dau)));
            const classNames = new Map(classes.map((row) => [row.ma_lop_hoc_phan, row.ten_lop]));

            el.teacherStatClasses.textContent = String(classes.length);
            el.teacherStatStudents.textContent = String(students);
            el.teacherStatSessions.textContent = String(current.length);
            el.teacherStatPending.textContent = String(pending);
            el.teacherGradeBadge.textContent = String(pending);
            el.teacherGradeBadge.hidden = pending === 0;

            if (todayRows.length === 0) {
                listState(el.teacherTodayList, "Hôm nay không có lịch dạy.");
            } else {
                const fragment = document.createDocumentFragment();
                todayRows.forEach((row, index) => {
                    const start = String(row.gio_bat_dau ?? "").slice(0, 5);
                    const end = String(row.gio_ket_thuc ?? "").slice(0, 5);
                    fragment.appendChild(listItem(
                        String(index + 1).padStart(2, "0"),
                        `${row.ma_lop_hoc_phan} · ${classNames.get(row.ma_lop_hoc_phan) ?? ""}`,
                        `${start}–${end} · Phòng ${row.phong_hoc}`,
                        start, "info"
                    ));
                });
                el.teacherTodayList.replaceChildren(fragment);
            }

            if (pendingByClass.length === 0) {
                listState(el.teacherPendingList, "Không có lớp nào còn thiếu tổng kết.");
            } else {
                const fragment = document.createDocumentFragment();
                for (const item of pendingByClass) {
                    fragment.appendChild(listItem(
                        "✎",
                        `${item.lesson.ma_lop_hoc_phan} · ${item.lesson.ten_lop}`,
                        `${item.missing} / ${item.total} sinh viên chưa có tổng kết`,
                        String(item.missing), "warning"
                    ));
                }
                el.teacherPendingList.replaceChildren(fragment);
            }

            el.teacherOverviewMessage.textContent =
                "Số liệu lấy từ lớp phân công, lịch học và bảng điểm hiện có.";
        } catch (error) {
            for (const key of [
                "teacherStatClasses", "teacherStatStudents",
                "teacherStatSessions", "teacherStatPending"
            ]) {
                el[key].textContent = "—";
            }
            el.teacherGradeBadge.hidden = true;
            listState(el.teacherTodayList, "Không tải được lịch dạy.");
            listState(el.teacherPendingList, "Không tải được dữ liệu điểm.");
            el.teacherOverviewMessage.textContent =
                `Không tải được dữ liệu tổng quan: ${error.message}`;
        } finally {
            loading = false;
            if (reloadPending) {
                reloadPending = false;
                void load();
            }
        }
    }

    refreshTeacherOverview = load;
    void load();
}

function initializeTeacherWorkspace() {
    const ids = [
        "teacherClassReload", "teacherClassMessage", "teacherClassTableBody",
        "teacherRosterClass", "teacherRosterMessage", "teacherRosterTableBody",
        "teacherScheduleReload", "teacherScheduleMessage", "teacherScheduleTableBody",
        "teacherGradeClass", "teacherGradeSearch", "teacherGradeReload",
        "teacherGradeMessage", "teacherGradeTableBody"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc trang giảng viên: ${id}`);
            return;
        }
        el[id] = element;
    }
    if (el.teacherClassTableBody.dataset.initialized === "true") return;
    el.teacherClassTableBody.dataset.initialized = "true";

    const registrationLabels = { DANG_KY: "Đang đăng ký", DA_HUY: "Đã hủy" };
    const gradeKeys = ["diem_bai_tap", "diem_giua_ky", "diem_cuoi_ky"];
    let classes = [];
    let courseNames = new Map();
    let semesterNames = new Map();
    let gradeRows = [];
    let busy = false;
    let savingCount = 0;
    let rosterRequest = 0;
    let gradeRequest = 0;

    function tableState(body, colSpan, text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = colSpan;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        body.replaceChildren(row);
    }

    function textCell(value, className = "") {
        const cell = document.createElement("td");
        if (className) cell.className = className;
        cell.textContent = String(value ?? "—");
        return cell;
    }

    function setBusy(value) {
        busy = value;
        const locked = value || savingCount > 0;
        const noClass = classes.length === 0;
        el.teacherClassReload.disabled = locked;
        el.teacherScheduleReload.disabled = locked;
        el.teacherGradeReload.disabled = locked || !el.teacherGradeClass.value;
        el.teacherRosterClass.disabled = locked || noClass;
        el.teacherGradeClass.disabled = locked || noClass;
        el.teacherGradeSearch.disabled =
            locked || !el.teacherGradeClass.value;
    }

    async function fetchList(path) {
        const response = await apiRequest(path);
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error(`Response danh sách không hợp lệ: ${path}`);
        }
        return data;
    }

    function fillClassSelect(select) {
        const previous = select.value;
        const fragment = document.createDocumentFragment();
        const empty = document.createElement("option");
        empty.value = "";
        empty.textContent = "Chọn lớp học phần";
        fragment.appendChild(empty);
        for (const item of classes) {
            const option = document.createElement("option");
            option.value = item.ma_lop_hoc_phan;
            option.textContent = `${item.ma_lop_hoc_phan} · ${item.ten_lop}`;
            fragment.appendChild(option);
        }
        select.replaceChildren(fragment);
        select.value = classes.some((item) => item.ma_lop_hoc_phan === previous)
            ? previous : "";
    }

    function renderClasses() {
        if (classes.length === 0) {
            tableState(el.teacherClassTableBody, 6, "Chưa được phân công lớp học phần nào.");
            return;
        }
        const fragment = document.createDocumentFragment();
        for (const item of classes) {
            const row = document.createElement("tr");
            row.append(
                textCell(item.ma_lop_hoc_phan, "cell-title"),
                textCell(item.ten_lop),
                textCell(courseNames.has(item.ma_mon_hoc)
                    ? `${item.ma_mon_hoc} · ${courseNames.get(item.ma_mon_hoc)}`
                    : item.ma_mon_hoc),
                textCell(semesterNames.has(item.ma_hoc_ky)
                    ? `${item.ma_hoc_ky} · ${semesterNames.get(item.ma_hoc_ky)}`
                    : item.ma_hoc_ky),
                textCell(item.si_so_toi_da)
            );

            const actionCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "table-actions";

            const roster = document.createElement("button");
            roster.type = "button";
            roster.className = "btn btn-secondary btn-sm";
            roster.textContent = "Xem sinh viên";
            roster.addEventListener("click", () => {
                if (busy) return;
                el.teacherRosterClass.value = item.ma_lop_hoc_phan;
                void loadRoster();
                el.teacherRosterClass.scrollIntoView({ behavior: "smooth", block: "center" });
            });

            const grades = document.createElement("button");
            grades.type = "button";
            grades.className = "btn btn-primary btn-sm";
            grades.textContent = "Nhập điểm";
            grades.addEventListener("click", () => {
                if (busy || savingCount > 0) return;
                el.teacherGradeClass.value = item.ma_lop_hoc_phan;
                showSection("grades");
                void loadGrades();
            });

            actions.append(roster, grades);
            actionCell.appendChild(actions);
            row.appendChild(actionCell);
            fragment.appendChild(row);
        }
        el.teacherClassTableBody.replaceChildren(fragment);
    }

    async function loadClasses() {
        el.teacherClassMessage.textContent = "Đang tải danh sách lớp.";
        tableState(el.teacherClassTableBody, 6, "Đang tải dữ liệu.");
        try {
            const [classResult, courseResult, semesterResult] = await Promise.allSettled([
                fetchList("/lop-hoc-phan/"),
                fetchList("/mon-hoc/"),
                fetchList("/hoc-ky/")
            ]);
            if (classResult.status === "rejected") throw classResult.reason;

            classes = classResult.value;
            courseNames = new Map(courseResult.status === "fulfilled"
                ? courseResult.value.map((row) => [row.ma_mon_hoc, row.ten_mon_hoc]) : []);
            semesterNames = new Map(semesterResult.status === "fulfilled"
                ? semesterResult.value.map((row) => [row.ma_hoc_ky, row.ten_hoc_ky]) : []);

            fillClassSelect(el.teacherRosterClass);
            fillClassSelect(el.teacherGradeClass);
            renderClasses();
            el.teacherClassMessage.textContent =
                `Đã tải ${classes.length} lớp được phân công. ` +
                "Sĩ số tối đa không phải số sinh viên đã đăng ký.";
            if (courseResult.status === "rejected" || semesterResult.status === "rejected") {
                el.teacherClassMessage.textContent +=
                    " Chưa tải được tên môn học hoặc học kỳ; đang hiển thị mã.";
            }
            return true;
        } catch (error) {
            classes = [];
            fillClassSelect(el.teacherRosterClass);
            fillClassSelect(el.teacherGradeClass);
            tableState(el.teacherClassTableBody, 6, "Không tải được danh sách lớp.");
            el.teacherClassMessage.textContent = `Lỗi tải lớp: ${error.message}`;
            return false;
        }
    }

    async function loadRoster() {
        const classId = el.teacherRosterClass.value;
        const request = ++rosterRequest;
        if (!classId) {
            tableState(el.teacherRosterTableBody, 5, "Chưa chọn lớp.");
            el.teacherRosterMessage.textContent = "Chọn lớp để xem danh sách sinh viên.";
            return;
        }
        el.teacherRosterMessage.textContent = "Đang tải danh sách sinh viên.";
        tableState(el.teacherRosterTableBody, 5, "Đang tải dữ liệu.");
        try {
            const rows = await fetchList(
                `/lop-hoc-phan/${encodeURIComponent(classId)}/sinh-vien`
            );
            if (request !== rosterRequest) return;
            if (rows.length === 0) {
                tableState(el.teacherRosterTableBody, 5, "Lớp chưa có sinh viên đăng ký.");
            } else {
                const fragment = document.createDocumentFragment();
                for (const item of rows) {
                    const row = document.createElement("tr");
                    const statusCell = document.createElement("td");
                    const badge = document.createElement("span");
                    badge.className = item.trang_thai === "DANG_KY" ? "badge success" : "badge neutral";
                    badge.textContent = registrationLabels[item.trang_thai] || item.trang_thai;
                    statusCell.appendChild(badge);
                    row.append(
                        textCell(item.ma_dang_ky),
                        textCell(item.ma_sinh_vien, "cell-title"),
                        textCell(item.ho_ten),
                        textCell(String(item.ngay_dang_ky ?? "").replace("T", " ")),
                        statusCell
                    );
                    fragment.appendChild(row);
                }
                el.teacherRosterTableBody.replaceChildren(fragment);
            }
            const active = rows.filter((row) => row.trang_thai === "DANG_KY").length;
            el.teacherRosterMessage.textContent =
                `${active} sinh viên đang đăng ký, ${rows.length - active} đăng ký đã hủy.`;
        } catch (error) {
            if (request !== rosterRequest) return;
            tableState(el.teacherRosterTableBody, 5, "Không tải được danh sách sinh viên.");
            el.teacherRosterMessage.textContent = error.message;
        }
    }

    async function loadSchedules() {
        el.teacherScheduleMessage.textContent = "Đang tải lịch dạy.";
        tableState(el.teacherScheduleTableBody, 6, "Đang tải dữ liệu.");
        try {
            const rows = await fetchList("/lich-hoc/");
            rows.sort((a, b) =>
                a.thu - b.thu || String(a.gio_bat_dau).localeCompare(String(b.gio_bat_dau))
            );
            if (rows.length === 0) {
                tableState(el.teacherScheduleTableBody, 6, "Chưa có lịch dạy được cấu hình.");
            } else {
                const fragment = document.createDocumentFragment();
                for (const item of rows) {
                    const row = document.createElement("tr");
                    const start = String(item.gio_bat_dau ?? "").slice(0, 5);
                    const end = String(item.gio_ket_thuc ?? "").slice(0, 5);
                    row.append(
                        textCell(item.ma_lop_hoc_phan, "cell-title"),
                        textCell(item.thu === 8 ? "Chủ nhật" : `Thứ ${item.thu}`),
                        textCell(`${start}–${end}`),
                        textCell(item.phong_hoc),
                        textCell(item.ngay_ap_dung_tu),
                        textCell(item.ngay_ap_dung_den)
                    );
                    fragment.appendChild(row);
                }
                el.teacherScheduleTableBody.replaceChildren(fragment);
            }
            el.teacherScheduleMessage.textContent = `Đã tải ${rows.length} lịch dạy.`;
        } catch (error) {
            tableState(el.teacherScheduleTableBody, 6, "Không tải được lịch dạy.");
            el.teacherScheduleMessage.textContent = error.message;
        }
    }

    function formatTotal(value) {
        return value === null || value === undefined ? "Chưa đủ điểm" : String(value);
    }

    function readScore(input) {
        if (input.validity.badInput) return { error: "Điểm không đúng định dạng số." };
        const raw = input.value.trim();
        if (raw === "") return { value: null };
        const value = Number(raw);
        if (!Number.isFinite(value) || value < 0 || value > 10) {
            return { error: "Điểm phải nằm trong khoảng 0 đến 10." };
        }
        return { value };
    }

    async function saveGradeRow(row, inputs, totalCell, button) {
        const payload = {};
        for (const key of gradeKeys) {
            const result = readScore(inputs[key]);
            if (result.error) {
                inputs[key].focus();
                showToast(`${row.ma_sinh_vien}: ${result.error}`, "error");
                return;
            }
            payload[key] = result.value;
        }

        if (!row.grade && gradeKeys.every((key) => payload[key] === null)) {
            showToast(`${row.ma_sinh_vien}: nhập ít nhất một điểm để tạo bộ điểm.`, "error");
            return;
        }
        if (row.grade && gradeKeys.every((key) => payload[key] === (row.grade[key] ?? null))) {
            showToast(`${row.ma_sinh_vien}: chưa có thay đổi.`);
            return;
        }

        const isUpdate = Boolean(row.grade);
        const path = isUpdate
            ? `/diem/${encodeURIComponent(row.grade.ma_diem)}`
            : "/diem/";
        if (!isUpdate) payload.ma_dang_ky = row.ma_dang_ky;

        savingCount += 1;
        setBusy(busy);
        button.disabled = true;
        button.textContent = "Đang lưu.";
        Object.values(inputs).forEach((input) => { input.disabled = true; });

        try {
            const response = await apiRequest(path, {
                method: isUpdate ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const saved = await response.json();
            row.grade = saved;
            delete row.draft;
            for (const key of gradeKeys) {
                inputs[key].value = saved[key] ?? "";
            }
            totalCell.textContent = formatTotal(saved.diem_tong_ket);
            showToast(`Đã lưu điểm của ${row.ma_sinh_vien}.`);
            if (typeof refreshTeacherOverview === "function") {
                void refreshTeacherOverview();
            }
        } catch (error) {
            el.teacherGradeMessage.textContent =
                `Không lưu được điểm của ${row.ma_sinh_vien}: ${error.message}`;
            showToast(error.message, "error");
        } finally {
            savingCount -= 1;
            button.disabled = false;
            button.textContent = "Lưu";
            Object.values(inputs).forEach((input) => { input.disabled = false; });
            setBusy(busy);
        }
    }

    function renderGrades() {
        const keyword = el.teacherGradeSearch.value.trim().toLowerCase();
        const filtered = gradeRows.filter((row) =>
            String(row.ma_sinh_vien).toLowerCase().includes(keyword) ||
            String(row.ho_ten).toLowerCase().includes(keyword)
        );
        if (filtered.length === 0) {
            tableState(
                el.teacherGradeTableBody, 7,
                gradeRows.length === 0
                    ? "Lớp chưa có sinh viên đang đăng ký."
                    : "Không tìm thấy sinh viên phù hợp."
            );
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of filtered) {
            const row = document.createElement("tr");
            row.append(
                textCell(item.ma_sinh_vien, "cell-title"),
                textCell(item.ho_ten)
            );

            const inputs = {};
            for (const key of gradeKeys) {
                const cell = document.createElement("td");
                const input = document.createElement("input");
                input.type = "number";
                input.min = "0";
                input.max = "10";
                input.step = "any";
                input.value = item.draft?.[key] ?? item.grade?.[key] ?? "";
                input.addEventListener("input", () => {
                    item.draft ??= {};
                    item.draft[key] = input.value;
                });
                input.setAttribute("aria-label", `${key} của ${item.ma_sinh_vien}`);
                inputs[key] = input;
                cell.appendChild(input);
                row.appendChild(cell);
            }

            const totalCell = textCell(formatTotal(item.grade?.diem_tong_ket), "cell-title");
            row.appendChild(totalCell);

            const actionCell = document.createElement("td");
            const save = document.createElement("button");
            save.type = "button";
            save.className = "btn btn-primary btn-sm";
            save.textContent = "Lưu";
            save.addEventListener("click", () => {
                void saveGradeRow(item, inputs, totalCell, save);
            });
            actionCell.appendChild(save);
            row.appendChild(actionCell);
            fragment.appendChild(row);
        }
        el.teacherGradeTableBody.replaceChildren(fragment);
    }

    async function loadGrades() {
        if (savingCount > 0) return;

        const classId = el.teacherGradeClass.value;
        const request = ++gradeRequest;
        gradeRows = [];
        if (!classId) {
            tableState(el.teacherGradeTableBody, 7, "Chưa chọn lớp.");
            el.teacherGradeMessage.textContent =
                "Chọn lớp để nhập điểm. Điểm từ 0 đến 10; để trống nghĩa là chưa có điểm.";
            setBusy(busy);
            return;
        }
        el.teacherGradeMessage.textContent = "Đang tải bảng điểm.";
        tableState(el.teacherGradeTableBody, 7, "Đang tải dữ liệu.");
        setBusy(true);
        try {
            const [roster, grades] = await Promise.all([
                fetchList(`/lop-hoc-phan/${encodeURIComponent(classId)}/sinh-vien`),
                fetchList("/diem/")
            ]);
            if (request !== gradeRequest) return;
            const byRegistration = new Map(grades.map((grade) => [grade.ma_dang_ky, grade]));
            gradeRows = roster
                .filter((row) => row.trang_thai === "DANG_KY")
                .map((row) => ({ ...row, grade: byRegistration.get(row.ma_dang_ky) ?? null }));
            renderGrades();
            const cancelled = roster.length - gradeRows.length;
            el.teacherGradeMessage.textContent =
                `${gradeRows.length} sinh viên đang đăng ký` +
                (cancelled > 0 ? `; ${cancelled} đăng ký đã hủy không hiển thị.` : ".");
        } catch (error) {
            if (request !== gradeRequest) return;
            tableState(el.teacherGradeTableBody, 7, "Không tải được bảng điểm.");
            el.teacherGradeMessage.textContent = error.message;
        } finally {
            if (request === gradeRequest) setBusy(false);
        }
    }

    async function reloadClassesAndRoster() {
        if (busy || savingCount > 0) return;
        setBusy(true);
        try {
            await loadClasses();
        } finally {
            setBusy(false);
        }
        await loadRoster();
    }

    el.teacherClassReload.addEventListener("click", () => {
        void reloadClassesAndRoster();
    });
    el.teacherRosterClass.addEventListener("change", () => {
        void loadRoster();
    });
    el.teacherScheduleReload.addEventListener("click", async () => {
        if (busy || savingCount > 0) return;
        setBusy(true);
        try {
            await loadSchedules();
        } finally {
            setBusy(false);
        }
    });
    el.teacherGradeClass.addEventListener("change", () => {
        el.teacherGradeSearch.value = "";
        void loadGrades();
    });
    el.teacherGradeReload.addEventListener("click", () => {
        if (!busy && savingCount === 0) void loadGrades();
    });
    el.teacherGradeSearch.addEventListener("input", () => {
        if (!busy && savingCount === 0) renderGrades();
    });

    (async () => {
        setBusy(true);
        try {
            await Promise.all([loadClasses(), loadSchedules()]);
        } finally {
            setBusy(false);
        }
        await loadRoster();
        await loadGrades();
    })();
}

let refreshStudentOverview = null;

function initializeStudentOverview() {
    const ids = [
        "studentTodayLabel", "studentOverviewMessage", "studentStatClasses",
        "studentStatCredits", "studentStatGrades", "studentStatCancelled",
        "studentTodayList", "studentOpenSemesterList",
        "studentTopbarSemester", "studentRegBadge"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc tổng quan sinh viên: ${id}`);
            return;
        }
        el[id] = element;
    }

    const weekdayNames = {
        2: "Thứ Hai", 3: "Thứ Ba", 4: "Thứ Tư", 5: "Thứ Năm",
        6: "Thứ Sáu", 7: "Thứ Bảy", 8: "Chủ nhật"
    };
    let loading = false;
    let reloadPending = false;

    function vietnamNow() {
        const shifted = new Date(Date.now() + 7 * 60 * 60 * 1000);
        const iso = shifted.toISOString();
        const day = shifted.getUTCDay();
        return {
            date: iso.slice(0, 10),
            datetime: iso.slice(0, 19),
            thu: day === 0 ? 8 : day + 1
        };
    }

    function normalizeDatetime(value) {
        return String(value ?? "").replace(" ", "T").slice(0, 19);
    }

    function listState(container, text) {
        const state = document.createElement("div");
        state.className = "empty-state";
        state.textContent = text;
        container.replaceChildren(state);
    }

    function listItem(icon, title, subtitle, badgeText = "", badgeClass = "") {
        const item = document.createElement("div");
        item.className = "list-item";
        const iconEl = document.createElement("span");
        iconEl.className = "list-icon";
        iconEl.textContent = icon;
        const copy = document.createElement("div");
        copy.className = "list-copy";
        const strong = document.createElement("strong");
        strong.textContent = title;
        const span = document.createElement("span");
        span.textContent = subtitle;
        copy.append(strong, span);
        item.append(iconEl, copy);
        if (badgeText) {
            const badge = document.createElement("span");
            badge.className = `badge ${badgeClass}`;
            badge.textContent = badgeText;
            item.appendChild(badge);
        }
        return item;
    }

    async function fetchList(path) {
        const response = await apiRequest(path);
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error(`Response danh sách không hợp lệ: ${path}`);
        }
        return data;
    }

    async function load() {
        if (loading) {
            reloadPending = true;
            return;
        }
        loading = true;
        const now = vietnamNow();
        const [year, month, day] = now.date.split("-");
        el.studentTodayLabel.textContent =
            `${weekdayNames[now.thu]}, ${day}/${month}/${year}`;
        el.studentOverviewMessage.textContent = "Đang tải dữ liệu tổng quan.";

        try {
            const [registrations, classes, courses, grades, schedules, semesters] =
                await Promise.all([
                    fetchList("/dang-ky/"),
                    fetchList("/lop-hoc-phan/"),
                    fetchList("/mon-hoc/"),
                    fetchList("/diem/"),
                    fetchList("/lich-hoc/"),
                    fetchList("/hoc-ky/")
                ]);

            const classMap = new Map(classes.map((row) => [row.ma_lop_hoc_phan, row]));
            const courseMap = new Map(courses.map((row) => [row.ma_mon_hoc, row]));
            const active = registrations.filter((row) => row.trang_thai === "DANG_KY");
            const activeIds = new Set(active.map((row) => row.ma_lop_hoc_phan));

            const credits = active.reduce((sum, row) => {
                const lesson = classMap.get(row.ma_lop_hoc_phan);
                const course = lesson ? courseMap.get(lesson.ma_mon_hoc) : null;
                if (!Number.isInteger(course?.so_tin_chi) || course.so_tin_chi <= 0) {
                    throw new Error(`Thiếu thông tin tín chỉ của lớp ${row.ma_lop_hoc_phan}.`);
                }
                return sum + course.so_tin_chi;
            }, 0);

            el.studentStatClasses.textContent = String(active.length);
            el.studentStatCredits.textContent = String(credits);
            el.studentStatGrades.textContent = String(grades.length);
            el.studentStatCancelled.textContent =
                String(registrations.length - active.length);

            const today = schedules
                .filter((row) =>
                    activeIds.has(row.ma_lop_hoc_phan) &&
                    row.thu === now.thu &&
                    row.ngay_ap_dung_tu <= now.date &&
                    now.date <= row.ngay_ap_dung_den
                )
                .sort((a, b) => String(a.gio_bat_dau).localeCompare(String(b.gio_bat_dau)));

            if (today.length === 0) {
                listState(el.studentTodayList, "Hôm nay không có lịch học.");
            } else {
                const fragment = document.createDocumentFragment();
                today.forEach((row, index) => {
                    const lesson = classMap.get(row.ma_lop_hoc_phan);
                    const course = lesson ? courseMap.get(lesson.ma_mon_hoc) : null;
                    const start = String(row.gio_bat_dau ?? "").slice(0, 5);
                    const end = String(row.gio_ket_thuc ?? "").slice(0, 5);
                    fragment.appendChild(listItem(
                        String(index + 1).padStart(2, "0"),
                        course?.ten_mon_hoc ?? row.ma_lop_hoc_phan,
                        `${row.ma_lop_hoc_phan} · ${start}–${end} · Phòng ${row.phong_hoc}`,
                        start,
                        "info"
                    ));
                });
                el.studentTodayList.replaceChildren(fragment);
            }

            const open = semesters.filter((row) => row.trang_thai === "MO");
            let inWindow = false;
            if (open.length === 0) {
                listState(el.studentOpenSemesterList, "Hiện không có học kỳ mở đăng ký.");
                el.studentTopbarSemester.textContent = "Không có học kỳ mở đăng ký";
            } else {
                const fragment = document.createDocumentFragment();
                for (const row of open) {
                    const openAt = normalizeDatetime(row.ngay_mo_dang_ky);
                    const closeAt = normalizeDatetime(row.ngay_dong_dang_ky);
                    const within = openAt <= now.datetime && now.datetime <= closeAt;
                    inWindow = inWindow || within;
                    fragment.appendChild(listItem(
                        "!",
                        `${row.ten_hoc_ky} · ${row.nam_hoc}`,
                        `Đăng ký: ${openAt.replace("T", " ")} – ${closeAt.replace("T", " ")}`,
                        within ? "Đang mở" : "Ngoài thời gian",
                        within ? "success" : "neutral"
                    ));
                }
                el.studentOpenSemesterList.replaceChildren(fragment);
                el.studentTopbarSemester.textContent =
                    `${open[0].ten_hoc_ky} · Năm học ${open[0].nam_hoc}`;
            }
            el.studentRegBadge.hidden = !inWindow;

            el.studentOverviewMessage.textContent =
                "Số liệu lấy từ dữ liệu đăng ký, lịch học và điểm hiện có.";
        } catch (error) {
            for (const key of [
                "studentStatClasses", "studentStatCredits",
                "studentStatGrades", "studentStatCancelled"
            ]) {
                el[key].textContent = "—";
            }
            listState(el.studentTodayList, "Không tải được lịch học.");
            listState(el.studentOpenSemesterList, "Không tải được học kỳ.");
            el.studentRegBadge.hidden = true;
            el.studentOverviewMessage.textContent =
                `Không tải được dữ liệu tổng quan: ${error.message}`;
        } finally {
            loading = false;
            if (reloadPending) {
                reloadPending = false;
                void load();
            }
        }
    }

    refreshStudentOverview = load;
    void load();
}

function initializeStudentWorkspace() {
    const ids = [
        "studentRegReload", "studentRegSearch", "studentRegFilter",
        "studentRegMessage", "studentRegGrid",
        "studentMyRegMessage", "studentMyRegTableBody",
        "studentScheduleReload", "studentScheduleMessage", "studentScheduleTableBody",
        "studentResultReload", "studentResultMessage", "studentResultTableBody"
    ];
    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc trang sinh viên: ${id}`);
            return;
        }
        el[id] = element;
    }
    if (el.studentRegGrid.dataset.initialized === "true") return;
    el.studentRegGrid.dataset.initialized = "true";

    const registrationLabels = { DANG_KY: "Đang đăng ký", DA_HUY: "Đã hủy" };
    let openClasses = [];
    let classNames = new Map();
    let registrations = [];
    let busy = false;

    function tableState(body, colSpan, text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const state = document.createElement("div");
        cell.colSpan = colSpan;
        state.className = "empty-state";
        state.textContent = text;
        cell.appendChild(state);
        row.appendChild(cell);
        body.replaceChildren(row);
    }

    function gridState(text) {
        const state = document.createElement("div");
        state.className = "empty-state";
        state.textContent = text;
        el.studentRegGrid.replaceChildren(state);
    }

    function textCell(value, className = "") {
        const cell = document.createElement("td");
        if (className) cell.className = className;
        cell.textContent = String(value ?? "—");
        return cell;
    }

    function classLabel(classId) {
        return classNames.has(classId)
            ? `${classId} · ${classNames.get(classId)}`
            : classId;
    }

    function vietnamNow() {
        return new Date(Date.now() + 7 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 19);
    }

    function normalizeDatetime(value) {
        return String(value ?? "").replace(" ", "T").slice(0, 19);
    }

    function setBusy(value) {
        busy = value;
        el.studentRegReload.disabled = value;
        el.studentScheduleReload.disabled = value;
        el.studentResultReload.disabled = value;
        el.studentRegSearch.disabled = value;
        el.studentRegFilter.disabled = value;
        document
            .querySelectorAll("#studentRegGrid button, #studentMyRegTableBody button")
            .forEach((button) => { button.disabled = value; });
    }

    async function fetchList(path) {
        const response = await apiRequest(path);
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error(`Response danh sách không hợp lệ: ${path}`);
        }
        return data;
    }

    function registrationFor(classId) {
        return registrations.find((row) => row.ma_lop_hoc_phan === classId) ?? null;
    }

    async function changeRegistration(action, item) {
        if (busy) return;
        let path;
        let options;
        let successText;

        if (action === "register") {
            path = "/dang-ky/";
            options = {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ma_lop_hoc_phan: item.ma_lop_hoc_phan })
            };
            successText = `Đã đăng ký lớp ${item.ma_lop_hoc_phan}.`;
        } else {
            if (action === "cancel" && !window.confirm(
                `Hủy đăng ký lớp ${item.ma_lop_hoc_phan}?\n` +
                "Không thể hủy đăng ký đã có điểm."
            )) return;
            const suffix = action === "cancel" ? "huy" : "dang-ky-lai";
            path = `/dang-ky/${encodeURIComponent(item.ma_dang_ky)}/${suffix}`;
            options = { method: "PUT" };
            successText = action === "cancel"
                ? `Đã hủy đăng ký lớp ${item.ma_lop_hoc_phan}.`
                : `Đã đăng ký lại lớp ${item.ma_lop_hoc_phan}.`;
        }

        setBusy(true);
        try {
            await apiRequest(path, options);
        } catch (error) {
            el.studentRegMessage.textContent = `Thao tác không thành công: ${error.message}`;
            showToast(error.message, "error");
            setBusy(false);
            return;
        }

        try {
            showToast(successText);
            await loadAll();
        } finally {
            setBusy(false);
        }
    }

    function renderOpenClasses() {
        const keyword = el.studentRegSearch.value.trim().toLowerCase();
        const filter = el.studentRegFilter.value;
        const now = vietnamNow();

        const filtered = openClasses.filter((item) => {
            const text = `${item.ma_lop_hoc_phan} ${item.ten_lop} ${item.ma_mon_hoc} ${item.ten_mon_hoc}`
                .toLowerCase();
            if (!text.includes(keyword)) return false;
            const registration = registrationFor(item.ma_lop_hoc_phan);
            const active = registration?.trang_thai === "DANG_KY";
            if (filter === "registered") return active;
            if (filter === "available") {
                return !active && item.so_da_dang_ky < item.si_so_toi_da;
            }
            return true;
        });

        if (filtered.length === 0) {
            gridState(
                openClasses.length === 0
                    ? "Hiện chưa có học kỳ nào mở đăng ký."
                    : "Không có lớp phù hợp với bộ lọc."
            );
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of filtered) {
            const registration = registrationFor(item.ma_lop_hoc_phan);
            const active = registration?.trang_thai === "DANG_KY";
            const cancelled = registration?.trang_thai === "DA_HUY";
            const full = item.so_da_dang_ky >= item.si_so_toi_da;
            const openAt = normalizeDatetime(item.ngay_mo_dang_ky);
            const closeAt = normalizeDatetime(item.ngay_dong_dang_ky);
            const inWindow = openAt <= now && now <= closeAt;

            const card = document.createElement("article");
            card.className = "course-card";

            const code = document.createElement("p");
            code.className = "course-code";
            code.textContent = `${item.ma_lop_hoc_phan} · ${item.so_tin_chi} tín chỉ`;

            const title = document.createElement("h3");
            title.textContent = item.ten_mon_hoc;

            const meta = document.createElement("div");
            meta.className = "course-meta";
            for (const line of [
                `Lớp: ${item.ten_lop}`,
                `Giảng viên: ${item.ten_giao_vien}`,
                `Học kỳ: ${item.ten_hoc_ky}`,
                `Đã đăng ký: ${item.so_da_dang_ky} / ${item.si_so_toi_da}`,
                `Đăng ký: ${openAt.replace("T", " ")} – ${closeAt.replace("T", " ")}`
            ]) {
                const span = document.createElement("span");
                span.textContent = line;
                meta.appendChild(span);
            }

            const footer = document.createElement("div");
            footer.className = "course-footer";

            const badge = document.createElement("span");
            const button = document.createElement("button");
            button.type = "button";
            button.disabled = busy;

            if (active) {
                badge.className = "badge success";
                badge.textContent = "Đã đăng ký";
                button.className = "btn btn-danger btn-sm";
                button.textContent = "Hủy đăng ký";
                button.addEventListener("click", () => changeRegistration("cancel", registration));
            } else if (cancelled) {
                badge.className = "badge neutral";
                badge.textContent = "Đã hủy";
                button.className = "btn btn-primary btn-sm";
                button.textContent = "Đăng ký lại";
                button.addEventListener("click", () => changeRegistration("reactivate", registration));
            } else {
                badge.className = full ? "badge warning" : "badge info";
                badge.textContent = full
                    ? "Đã đủ chỗ"
                    : `Còn ${item.si_so_toi_da - item.so_da_dang_ky} chỗ`;
                button.className = "btn btn-primary btn-sm";
                button.textContent = "Đăng ký";
                button.addEventListener("click", () => changeRegistration("register", item));
            }

            if (!inWindow) {
                badge.className = "badge neutral";
                badge.textContent = "Ngoài thời gian đăng ký";
            }

            footer.append(badge, button);
            card.append(code, title, meta, footer);
            fragment.appendChild(card);
        }
        el.studentRegGrid.replaceChildren(fragment);
    }

    function renderMyRegistrations() {
        if (registrations.length === 0) {
            tableState(el.studentMyRegTableBody, 5, "Bạn chưa có đăng ký nào.");
            el.studentMyRegMessage.textContent = "Chưa có đăng ký.";
            return;
        }
        const fragment = document.createDocumentFragment();
        for (const item of registrations) {
            const row = document.createElement("tr");

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");
            badge.className = item.trang_thai === "DANG_KY" ? "badge success" : "badge neutral";
            badge.textContent = registrationLabels[item.trang_thai] || item.trang_thai;
            statusCell.appendChild(badge);

            const actionCell = document.createElement("td");
            const button = document.createElement("button");
            button.type = "button";
            button.disabled = busy;
            if (item.trang_thai === "DANG_KY") {
                button.className = "btn btn-danger btn-sm";
                button.textContent = "Hủy";
                button.addEventListener("click", () => changeRegistration("cancel", item));
            } else {
                button.className = "btn btn-secondary btn-sm";
                button.textContent = "Đăng ký lại";
                button.addEventListener("click", () => changeRegistration("reactivate", item));
            }
            actionCell.appendChild(button);

            row.append(
                textCell(item.ma_dang_ky),
                textCell(classLabel(item.ma_lop_hoc_phan), "cell-title"),
                textCell(normalizeDatetime(item.ngay_dang_ky).replace("T", " ")),
                statusCell,
                actionCell
            );
            fragment.appendChild(row);
        }
        el.studentMyRegTableBody.replaceChildren(fragment);
        const active = registrations.filter((row) => row.trang_thai === "DANG_KY").length;
        el.studentMyRegMessage.textContent =
            `${active} lớp đang đăng ký, ${registrations.length - active} đăng ký đã hủy.`;
    }

    async function loadRegistration() {
        el.studentRegMessage.textContent = "Đang tải danh sách lớp mở đăng ký.";
        gridState("Đang tải dữ liệu.");
        try {
            const [open, mine, allClasses] = await Promise.all([
                fetchList("/lop-hoc-phan/dang-ky-mo"),
                fetchList("/dang-ky/"),
                fetchList("/lop-hoc-phan/")
            ]);
            openClasses = open;
            registrations = mine;
            classNames = new Map(allClasses.map((row) => [row.ma_lop_hoc_phan, row.ten_lop]));
            renderOpenClasses();
            renderMyRegistrations();
            el.studentRegMessage.textContent =
                `Có ${open.length} lớp thuộc học kỳ đang mở đăng ký.`;
            return true;
        } catch (error) {
            openClasses = [];
            registrations = [];
            gridState("Không tải được danh sách lớp.");
            tableState(el.studentMyRegTableBody, 5, "Không tải được dữ liệu đăng ký.");
            el.studentRegMessage.textContent =
                `Lỗi tải đăng ký: ${error.message}`;
            el.studentMyRegMessage.textContent =
                "Không tải được đăng ký. Chọn Tải lại để thử lại.";
            return false;
        }
    }

    async function loadSchedule() {
        el.studentScheduleMessage.textContent = "Đang tải thời khóa biểu.";
        tableState(el.studentScheduleTableBody, 6, "Đang tải dữ liệu.");
        try {
            const activeClasses = new Set(
                registrations
                    .filter((row) => row.trang_thai === "DANG_KY")
                    .map((row) => row.ma_lop_hoc_phan)
            );
            const rows = (await fetchList("/lich-hoc/"))
                .filter((row) => activeClasses.has(row.ma_lop_hoc_phan))
                .sort((a, b) =>
                    a.thu - b.thu ||
                    String(a.gio_bat_dau).localeCompare(String(b.gio_bat_dau))
                );

            if (rows.length === 0) {
                tableState(
                    el.studentScheduleTableBody, 6,
                    "Chưa có lịch học cho các lớp đang đăng ký."
                );
            } else {
                const fragment = document.createDocumentFragment();
                for (const item of rows) {
                    const row = document.createElement("tr");
                    const start = String(item.gio_bat_dau ?? "").slice(0, 5);
                    const end = String(item.gio_ket_thuc ?? "").slice(0, 5);
                    row.append(
                        textCell(classLabel(item.ma_lop_hoc_phan), "cell-title"),
                        textCell(item.thu === 8 ? "Chủ nhật" : `Thứ ${item.thu}`),
                        textCell(`${start}–${end}`),
                        textCell(item.phong_hoc),
                        textCell(item.ngay_ap_dung_tu),
                        textCell(item.ngay_ap_dung_den)
                    );
                    fragment.appendChild(row);
                }
                el.studentScheduleTableBody.replaceChildren(fragment);
            }
            el.studentScheduleMessage.textContent =
                `Có ${rows.length} lịch học của ${activeClasses.size} lớp đang đăng ký.`;
        } catch (error) {
            tableState(el.studentScheduleTableBody, 6, "Không tải được thời khóa biểu.");
            el.studentScheduleMessage.textContent = error.message;
        }
    }

    async function loadResults() {
        el.studentResultMessage.textContent = "Đang tải bảng điểm.";
        tableState(el.studentResultTableBody, 5, "Đang tải dữ liệu.");
        try {
            const grades = await fetchList("/diem/");
            const byRegistration = new Map(grades.map((grade) => [grade.ma_dang_ky, grade]));
            const rows = registrations.filter((row) =>
                row.trang_thai === "DANG_KY" || byRegistration.has(row.ma_dang_ky)
            );

            if (rows.length === 0) {
                tableState(el.studentResultTableBody, 5, "Chưa có kết quả học tập.");
            } else {
                const fragment = document.createDocumentFragment();
                for (const item of rows) {
                    const grade = byRegistration.get(item.ma_dang_ky);
                    const row = document.createElement("tr");
                    row.append(
                        textCell(classLabel(item.ma_lop_hoc_phan), "cell-title"),
                        textCell(grade?.diem_bai_tap ?? "—"),
                        textCell(grade?.diem_giua_ky ?? "—"),
                        textCell(grade?.diem_cuoi_ky ?? "—"),
                        textCell(
                            grade
                                ? grade.diem_tong_ket ?? "Chưa đủ điểm"
                                : "Chưa có điểm",
                            "cell-title"
                        )
                    );
                    fragment.appendChild(row);
                }
                el.studentResultTableBody.replaceChildren(fragment);
            }
            el.studentResultMessage.textContent =
                `Có ${grades.length} bộ điểm. Tổng kết chỉ có khi đủ ba điểm thành phần.`;
        } catch (error) {
            tableState(el.studentResultTableBody, 5, "Không tải được bảng điểm.");
            el.studentResultMessage.textContent = error.message;
        }
    }

    async function loadAll() {
        const registrationLoaded = await loadRegistration();

        if (registrationLoaded) {
            await Promise.all([loadSchedule(), loadResults()]);
        } else {
            tableState(
                el.studentScheduleTableBody,
                6,
                "Chưa thể xác định lịch học vì tải đăng ký thất bại."
            );
            el.studentScheduleMessage.textContent =
                "Chọn Tải lại để tải lại dữ liệu đăng ký và lịch học.";

            tableState(
                el.studentResultTableBody,
                5,
                "Chưa thể ghép bảng điểm vì tải đăng ký thất bại."
            );
            el.studentResultMessage.textContent =
                "Chọn Tải lại để tải lại dữ liệu đăng ký và kết quả.";
        }

        if (typeof refreshStudentOverview === "function") {
            void refreshStudentOverview();
        }
    }

    async function reloadAll() {
        if (busy) return;
        setBusy(true);
        try {
            await loadAll();
        } finally {
            setBusy(false);
        }
    }

    el.studentRegReload.addEventListener("click", () => { void reloadAll(); });
    el.studentScheduleReload.addEventListener("click", () => { void reloadAll(); });
    el.studentResultReload.addEventListener("click", () => { void reloadAll(); });
    el.studentRegSearch.addEventListener("input", () => {
        if (!busy) renderOpenClasses();
    });
    el.studentRegFilter.addEventListener("change", () => {
        if (!busy) renderOpenClasses();
    });

    void reloadAll();
}

function initializePasswordChange() {
    const ids = [
        "passwordChangeOpen",
        "passwordChangeModal",
        "passwordChangeForm",
        "passwordChangeOld",
        "passwordChangeNew",
        "passwordChangeConfirm",
        "passwordChangeError",
        "passwordChangeSave"
    ];

    const el = {};
    for (const id of ids) {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Thiếu cấu trúc đổi mật khẩu: ${id}`);
            return;
        }
        el[id] = element;
    }

    const modal = el.passwordChangeModal;
    const form = el.passwordChangeForm;

    if (form.dataset.initialized === "true") return;
    form.dataset.initialized = "true";

    let busy = false;

    function setError(message) {
        el.passwordChangeError.textContent = message;
        el.passwordChangeError.classList.toggle(
            "visible", Boolean(message)
        );
    }

    function resetForm() {
        form.reset();
        setError("");
        el.passwordChangeConfirm.setCustomValidity("");
    }

    function setBusy(value) {
        busy = value;
        form.setAttribute("aria-busy", String(value));
        el.passwordChangeOpen.disabled = value;

        modal.querySelectorAll("input, button").forEach((element) => {
            element.disabled = value;
        });

        el.passwordChangeSave.textContent =
            value ? "Đang đổi mật khẩu..." : "Đổi mật khẩu";
    }

    el.passwordChangeOpen.disabled = false;
    el.passwordChangeSave.disabled = false;

    el.passwordChangeOpen.addEventListener("click", () => {
        if (busy) return;
        resetForm();
        modal.classList.add("open");
        el.passwordChangeOld.focus();
    });

    modal.querySelectorAll("[data-close-modal]").forEach((button) => {
        button.addEventListener("click", () => {
            if (busy) return;
            modal.classList.remove("open");
            resetForm();
            el.passwordChangeOpen.focus();
        });
    });

    // Xóa mật khẩu khi modal được đóng bằng Escape hoặc nhấn ngoài form.
    const observer = new MutationObserver(() => {
        if (!modal.classList.contains("open")) {
            resetForm();
        }
    });
    observer.observe(modal, {
        attributes: true,
        attributeFilter: ["class"]
    });

    for (const input of [
        el.passwordChangeNew,
        el.passwordChangeConfirm
    ]) {
        input.addEventListener("input", () => {
            el.passwordChangeConfirm.setCustomValidity("");
        });
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (busy) return;

        setError("");
        el.passwordChangeConfirm.setCustomValidity("");

        if (!form.reportValidity()) return;

        const oldPassword = el.passwordChangeOld.value;
        const newPassword = el.passwordChangeNew.value;
        const confirmation = el.passwordChangeConfirm.value;

        if (newPassword !== confirmation) {
            el.passwordChangeConfirm.setCustomValidity(
                "Mật khẩu nhập lại không khớp."
            );
            el.passwordChangeConfirm.reportValidity();
            return;
        }

        setBusy(true);

        try {
            await apiRequest("/auth/doi-mat-khau", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    mat_khau_cu: oldPassword,
                    mat_khau_moi: newPassword
                })
            });
        } catch (error) {
            setError(error.message);
            setBusy(false);

            el.passwordChangeOld.value = "";
            el.passwordChangeOld.focus();
            return;
        }

        resetForm();
        localStorage.removeItem("currentUser");
        window.location.replace("login.html");
    });
}

function setupLoginForm() {
    const loginForm = document.getElementById("loginForm") || document.querySelector("form");
    if (!loginForm) return;
    document.querySelectorAll("[data-demo-username]").forEach((button) => {
        button.addEventListener("click", () => {
            document.getElementById("username").value = button.dataset.demoUsername;
            document.getElementById("password").value = "DemoOnly2026!";
            document.getElementById("loginError")?.classList.remove("visible");
        });
    });
    document.getElementById("passwordToggle")?.addEventListener("click", () => {
        const input = document.getElementById("password");
        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        document.getElementById("passwordToggle").setAttribute("aria-label", visible ? "Ẩn mật khẩu" : "Hiện mật khẩu");
    });

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const usernameInput = document.getElementById("username") || loginForm.querySelector('input[type="text"]');
        const passwordInput = document.getElementById("password") || loginForm.querySelector('input[type="password"]');

        if (!usernameInput || !passwordInput) return;

        const ten_dang_nhap = usernameInput.value.trim();
        const mat_khau = passwordInput.value;

        try {
            const response = await apiRequest("/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ten_dang_nhap, mat_khau })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.detail || "Đăng nhập thất bại!");
                return;
            }

            localStorage.setItem("currentUser", JSON.stringify(data));
            window.location.href = data.redirect_url;

        } catch (err) {
            console.error("Lỗi kết nối máy chủ:", err);
            const error = document.getElementById("loginError");
            if (error) {
                error.textContent = err.message;
                error.classList.add("visible");
            }
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;

    if (page === "login") {
        setupLoginForm();
        return;
    }

    const currentUser = readCurrentUser();
    if (!currentUser?.access_token) {
        window.location.href = "login.html";
        return;
    }
    const rolePage = {
        ADMIN: "admin",
        QUAN_LY: "admin",
        GIAO_VIEN: "teacher",
        SINH_VIEN: "student"
    };
    const targetPage = rolePage[currentUser.vai_tro];

    if (!targetPage) {
        localStorage.removeItem("currentUser");
        window.location.replace("login.html");
        return;
    }

    if (targetPage !== page) {
        window.location.replace(`${targetPage}.html`);
        return;
    }

    initializeNavigation();
    initializeModals();
    initializePasswordChange();

    if (page === "student") {
        loadStudentProfile();
        initializeStudentOverview();
        initializeStudentWorkspace();
    } else if (page === "teacher") {
        loadTeacherProfile();
        initializeTeacherOverview();
        initializeTeacherWorkspace();
    } else if (page === "admin") {
        const sidebarName = document.getElementById("adminSidebarName");
        const sidebarSub = document.getElementById("adminSidebarSub");

        const roleLabels = {
            ADMIN: "Giáo vụ",
            QUAN_LY: "Giáo vụ"
        };

        if (sidebarName) {
            sidebarName.textContent = currentUser.ten_dang_nhap || "—";
        }
        if (sidebarSub) {
            sidebarSub.textContent =
                roleLabels[currentUser.vai_tro] || currentUser.vai_tro || "—";
        }

        initializeAdmin();
    }
});
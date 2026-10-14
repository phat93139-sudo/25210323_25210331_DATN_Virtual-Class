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
    const response = await fetch(`${apiBase}${path}`, { ...options, headers });
    if (!response.ok) {
        const data = await response.json();
        const message = typeof data.detail === "string" ? data.detail : "Dữ liệu gửi lên không hợp lệ.";
        if (response.status === 401 && document.body.dataset.page !== "login") {
            localStorage.removeItem("currentUser");
            window.location.href = "login.html";
        }
        throw new Error(message);
    }
    return response;
}

const statusLabels = {
    DANG_HOC: "Đang học", BAO_LUU: "Bảo lưu", TOT_NGHIEP: "Đã tốt nghiệp", THOI_HOC: "Nghỉ học",
    DANG_CONG_TAC: "Đang công tác", TAM_NGHI: "Tạm nghỉ", NGHI_VIEC: "Nghỉ việc"
};

//TIÊU ĐỀ & TIỆN ÍCH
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

// ĐIỀU HƯỚNG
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

    // Đăng xuất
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

    document.querySelector("[data-notification]")?.addEventListener("click", () => {
        showToast("Bạn có thông báo mới từ hệ thống.");
    });
}

function initializeModals() {
    const closeModal = (modal) => modal?.classList.remove("open");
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

// SINH VIÊN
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

        // 3. Cập nhật Avatar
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

//GIẢNG VIÊN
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

        const profileInputs = document.querySelectorAll("#profile input");
        if (profileInputs.length >= 5) {
            profileInputs[0].value = gv.ho_ten || "";
            profileInputs[1].value = gv.email || "";
            profileInputs[2].value = gv.so_dien_thoai || "Chưa cập nhật";
            profileInputs[3].value = gv.chuyen_mon || "";
            profileInputs[4].value = "Chưa có dữ liệu khoa";
            if (profileInputs[5]) profileInputs[5].value = statusLabels[gv.trang_thai] || gv.trang_thai;
        }
    } catch (err) {
        console.error("Lỗi cập nhật giảng viên:", err);
        showToast(err.message, "error");
    }
}

// ADMIN
async function loadAdminStats() {
    try {
        const res = await apiRequest("/sinh-vien/thong-ke/tong-quan");
        if (!res.ok) return;
        const data = await res.json();

        const statCards = document.querySelectorAll("#overview .stat-card strong");
        if (statCards.length >= 3) {
            statCards[0].textContent = data.tong_sinh_vien;
            statCards[1].textContent = data.tong_giang_vien;
            statCards[2].textContent = data.tong_mon_hoc;
        }
    } catch (err) {
        console.error("Lỗi tải thống kê admin:", err);
        showToast(err.message, "error");
    }
}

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

    //Lọc Sinh Viên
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

    // NÚT SỬA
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

    // NÚT XÓA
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

function initializeAdmin() {
    if (document.body.dataset.page !== "admin") return;

    const dateElement = document.getElementById("currentDate");
    if (dateElement) {
        dateElement.textContent = new Intl.DateTimeFormat("vi-VN", { 
            weekday: "long", day: "2-digit", month: "2-digit" 
        }).format(new Date());
    }

    document.getElementById("studentSearch")?.addEventListener("input", renderAdminStudents);
    document.getElementById("studentStatus")?.addEventListener("change", renderAdminStudents);

    // + THÊM SINH VIÊN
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

    // ĐÓNG
    document.querySelectorAll("#studentModal [data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.getElementById("studentModal")?.classList.remove("open");
        });
    });

    // CẬP NHẬT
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
    loadAdminTeacherTable();
    loadAdminStudentTable();
}

// LOGIN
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

// BOOTSTRAP
document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;

    if (page === "login") {
        setupLoginForm();
        return;
    }

    initializeNavigation();
    initializeModals();

    const currentUser = readCurrentUser();
    if (!currentUser?.access_token) {
        window.location.href = "login.html";
        return;
    }
    const rolePage = { ADMIN: "admin", GIAO_VIEN: "teacher", SINH_VIEN: "student" };
    if (rolePage[currentUser.vai_tro] !== page) {
        window.location.href = currentUser.redirect_url;
        return;
    }

    const notice = document.createElement("div");
    notice.className = "section-heading";
    notice.setAttribute("role", "note");
    const noticeText = document.createElement("p");
    noticeText.textContent = "Giao diện đang được tích hợp: đăng nhập, hồ sơ cá nhân, danh sách giảng viên, quản lý sinh viên và một phần thống kê đã nối API. Các mục khác vẫn là dữ liệu minh họa, chưa dùng để thao tác nghiệp vụ thật.";
    notice.appendChild(noticeText);
    document.querySelector("main")?.prepend(notice);

    if (page === "student") {
        loadStudentProfile();

    } else if (page === "teacher") {
        loadTeacherProfile();

    } else if (page === "admin") {
        initializeAdmin();
    }
});
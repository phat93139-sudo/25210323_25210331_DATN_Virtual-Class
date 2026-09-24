"use strict";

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
    toast.innerHTML = `<span aria-hidden="true">${type === "error" ? "!" : "✓"}</span><span>${message}</span>`;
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
        button.addEventListener("click", () => {
            localStorage.removeItem("currentUser");
            window.location.href = "login.html";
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
async function loadStudentProfile(maSv) {
    try {
        const response = await fetch(`http://127.0.0.1:8000/sinh-vien/${maSv}`);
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
        if (sidebarSub) sidebarSub.textContent = `${data.ma_sinh_vien} · Khóa 2025`;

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
            document.getElementById("profileAddress").value = data.dia_chi || "Công nghệ Thông tin";
            document.getElementById("profileStatus").value = data.trang_thai || "Đang học";
        }
    } catch (error) {
        console.error("Lỗi:", error);
        showToast("Lỗi khi kết nối dữ liệu sinh viên.", "error");
    }
}

//GIẢNG VIÊN
async function loadTeacherProfile(maGv) {
    try {
        const response = await fetch(`http://127.0.0.1:8000/giang-vien/${maGv}`);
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
        if (sidebarSub) sidebarSub.textContent = gv.chuyen_mon || "Khoa CNTT";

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
            profileInputs[4].value = "Công nghệ Thông tin";
            if (profileInputs[5]) profileInputs[5].value = gv.trang_thai || "Đang công tác";
        }
    } catch (err) {
        console.error("Lỗi cập nhật giảng viên:", err);
    }
}

// ADMIN
async function loadAdminStats() {
    try {
        const res = await fetch("http://127.0.0.1:8000/sinh-vien/thong-ke/tong-quan");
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
    }
}

async function loadAdminTeacherTable() {
    const body = document.getElementById("teacherTableBody");
    if (!body) return;

    try {
        const res = await fetch("http://127.0.0.1:8000/giang-vien/");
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
                <td>${escapeHtml(gv.chuyen_mon || "Khoa CNTT")}</td>
                <td>
                    <span class="badge ${gv.trang_thai === 'Đang công tác' ? 'success' : 'neutral'}">
                        ${escapeHtml(gv.trang_thai || 'Đang công tác')}
                    </span>
                </td>
            </tr>
        `).join("");

    } catch (err) {
        console.error("Lỗi tải bảng giảng viên:", err);
    }
}

async function loadAdminStudentTable() {
    const body = document.getElementById("studentTableBody");
    if (!body) return;

    try {
        const res = await fetch("http://127.0.0.1:8000/sinh-vien/");
        if (!res.ok) throw new Error("Không thể tải danh sách sinh viên");
        
        const studentList = await res.json();

        if (studentList.length === 0) {
            body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><strong>Chưa có dữ liệu sinh viên</strong></div></td></tr>`;
            return;
        }

        body.innerHTML = studentList.map((sv) => `
            <tr>
                <td class="cell-title">${escapeHtml(sv.ma_sinh_vien)}</td>
                <td>
                    <span class="cell-title">${escapeHtml(sv.ho_ten)}</span>
                    <span class="cell-subtitle">Mã ND: ${escapeHtml(sv.ma_nguoi_dung || "—")}</span>
                </td>
                <td>${escapeHtml(sv.ngay_sinh || "—")}</td>
                <td>${escapeHtml(sv.so_dien_thoai || "—")}</td>
                <td>
                    <span class="badge ${sv.trang_thai === 'Đang học' ? 'success' : 'warning'}">
                        ${escapeHtml(sv.trang_thai || 'Đang học')}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-secondary btn-sm">Sửa</button>
                        <button class="btn btn-danger btn-sm">Xóa</button>
                    </div>
                </td>
            </tr>
        `).join("");

    } catch (err) {
        console.error("Lỗi tải bảng sinh viên:", err);
    }
}

function initializeAdmin() {
    if (document.body.dataset.page !== "admin") return;

    const dateElement = document.getElementById("currentDate");
    if (dateElement) {
        dateElement.textContent = new Intl.DateTimeFormat("vi-VN", { 
            weekday: "long", day: "2-digit", month: "2-digit" 
        }).format(new Date());
    }

    loadAdminStats();
    loadAdminTeacherTable();
    loadAdminStudentTable();
}

    //Lọc Sinh Viên
let currentStudentList = [];

async function loadAdminStudentTable() {
    const body = document.getElementById("studentTableBody");
    if (!body) return;

    try {
        const res = await fetch("http://127.0.0.1:8000/sinh-vien/");
        if (!res.ok) throw new Error("Không thể kết nối danh sách sinh viên");
        
        currentStudentList = await res.json();
        renderAdminStudents(); // Hiển thị ra bảng sau khi tải xong

    } catch (err) {
        console.error("Lỗi tải bảng sinh viên:", err);
        body.innerHTML = `<tr><td colspan="6"><div class="empty-state"><strong>Lỗi kết nối máy chủ</strong></div></td></tr>`;
    }
}


let currentModalMode = "create";
let editingStudentId = null;

const statusMapToDb = {
    active: "Đang học",
    paused: "Bảo lưu",
    graduated: "Đã tốt nghiệp",
    leave: "Nghỉ học"
};

const statusMapToSelect = {
    "Đang học": "active",
    "Bảo lưu": "paused",
    "Đã tốt nghiệp": "graduated",
    "Nghỉ học": "leave"
};
function renderAdminStudents() {
    const body = document.getElementById("studentTableBody");
    if (!body) return;

    const keyword = document.getElementById("studentSearch")?.value.trim().toLowerCase() || "";
    const selectedStatus = document.getElementById("studentStatus")?.value || "all";

    const filtered = currentStudentList.filter((sv) => {
        const strId = String(sv.ma_sinh_vien);
        const strUserId = String(sv.ma_nguoi_dung || "");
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
            case "Đang học": return "badge success";
            case "Bảo lưu": return "badge warning";
            case "Đã tốt nghiệp": return "badge info";
            case "Nghỉ học": return "badge danger";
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
                    ${escapeHtml(sv.trang_thai || 'Đang học')}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-sm" data-edit-student="${sv.ma_sinh_vien}">Sửa</button>
                    <button class="btn btn-danger btn-sm" data-delete-student="${sv.ma_sinh_vien}">Xóa</button>
                </div>
            </td>
        </tr>
    `).join("");

    // NÚT SỬA
    body.querySelectorAll("[data-edit-student]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const maSv = Number(btn.dataset.editStudent);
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
            document.getElementById("studentEmail").value = `${sv.ma_nguoi_dung || sv.ma_sinh_vien}@uni.edu.vn`;
            document.getElementById("newStudentStatus").value = statusMapToSelect[sv.trang_thai] || "active";

            document.getElementById("studentModal")?.classList.add("open");
        });
    });

    // NÚT XÓA
    body.querySelectorAll("[data-delete-student]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const maSv = Number(btn.dataset.deleteStudent);
            const sv = currentStudentList.find((item) => item.ma_sinh_vien === maSv);
            const ten = sv ? sv.ho_ten : `Mã ${maSv}`;

            if (!window.confirm(`Bạn có chắc chắn muốn xóa sinh viên ${ten}?`)) return;

            try {
                const res = await fetch(`http://127.0.0.1:8000/sinh-vien/${maSv}`, { method: "DELETE" });
                if (!res.ok) throw new Error("Xóa thất bại");

                showToast("Đã xóa sinh viên thành công!");
                loadAdminStats();
                loadAdminStudentTable();
            } catch (err) {
                console.error("Lỗi xóa:", err);
                showToast("Lỗi máy chủ khi xóa sinh viên.", "error");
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

        if (currentModalMode === "edit" && editingStudentId) {
            const rawStatus = document.getElementById("newStudentStatus").value;
            const payload = {
                ho_ten: document.getElementById("studentName").value.trim(),
                ngay_sinh: document.getElementById("studentBirthday").value,
                so_dien_thoai: document.getElementById("studentPhone").value.trim(),
                trang_thai: statusMapToDb[rawStatus] || "Đang học"
            };

            try {
                const res = await fetch(`http://127.0.0.1:8000/sinh-vien/${editingStudentId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) throw new Error("Cập nhật thất bại");

                showToast("Cập nhật thông tin sinh viên thành công!");
                document.getElementById("studentModal")?.classList.remove("open");
                loadAdminStats();
                loadAdminStudentTable();

            } catch (err) {
                console.error("Lỗi cập nhật sinh viên:", err);
                showToast("Cập nhật thông tin thất bại.", "error");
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

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const usernameInput = document.getElementById("username") || loginForm.querySelector('input[type="text"]');
        const passwordInput = document.getElementById("password") || loginForm.querySelector('input[type="password"]');

        if (!usernameInput || !passwordInput) return;

        const ten_dang_nhap = usernameInput.value.trim();
        const mat_khau = passwordInput.value;

        try {
            const response = await fetch("http://127.0.0.1:8000/auth/login", {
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
            alert("Không thể kết nối đến máy chủ xác thực.");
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

    const userJson = localStorage.getItem("currentUser");
    const currentUser = userJson ? JSON.parse(userJson) : null;

    if (page === "student") {
        const targetId = currentUser ? currentUser.ma_nguoi_dung : 1;
        loadStudentProfile(targetId);

    } else if (page === "teacher") {
        const targetId = currentUser ? currentUser.ma_nguoi_dung : 1;
        loadTeacherProfile(targetId);

    } else if (page === "admin") {
        initializeAdmin();
    }
});
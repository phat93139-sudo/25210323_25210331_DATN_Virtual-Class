const apiOrigin = location.protocol === 'file:' ? 'http://127.0.0.1:8000' : location.origin;

export async function ApiRequest(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const user = JSON.parse(localStorage.getItem('virtualClassUser'));
    if (user) headers['Authorization'] = 'Bearer ' + user.access_token;

    const response = await fetch(apiOrigin + path, { ...options, headers });

    let data = null
    try {
        data = await response.json();
    } catch (err) {}

    if (response.status === 401) {
        localStorage.removeItem('virtualClassUser');
        location.hash = '/login';
    }

    if (!response.ok) {
        const message = Array.isArray(data?.detail) ? data.detail.map(e => e.msg).join(', ')
            : typeof data?.detail === 'string' ? data.detail : `Lỗi máy chủ (${response.status})`;
        const err = new Error(message);
        err.status = response.status;
        throw err;
    }
    return data;
}

export async function login(username, password) {
    const data = await ApiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ ten_dang_nhap: username, mat_khau: password }),
    });
    localStorage.setItem('virtualClassUser', JSON.stringify(data));
    return data;
}

export async function register(mssv, hoten, email, matkhau) {
    return await ApiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
            ten_dang_nhap: mssv,
            mat_khau: matkhau,
            ho_ten: hoten,
            email: email,
        })
    })
}

export async function logout() {
    try {
        await ApiRequest('/auth/logout', { method: 'POST' });
    } catch {

    }
    localStorage.removeItem('virtualClassUser');
}

export async function getMyProfile(role) {
    const path = role === 'teacher' ? '/giang-vien/me' : '/sinh-vien/me';
    return await ApiRequest(path);
}

export function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('virtualClassUser'));
    } catch {
        return null;
    }
}

export function isLoggedIn(){
    return localStorage.getItem('virtualClassUser') !== null;
}

export async function lopCuaToi() {
    return await ApiRequest('/lop/cua-toi');
}

export async function xemLop(maLop) {
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}`);
}

export async function taoLop(tenLop) {
    return await ApiRequest('/lop/', {
        method: 'POST',
        body: JSON.stringify({
            ten_lop: tenLop
        })
    });
}

export async function thamGiaLop(maMoi) {
    return await ApiRequest('/lop/tham-gia', {
        method: 'POST',
        body: JSON.stringify({ ma_moi: maMoi }),
    });
}

export async function layAvatar() {
    return await ApiRequest('/avatar/me')
}

export async function luuAvatar(avatar) {
    return await ApiRequest('/avatar/me', {
        method: 'PUT',
        body: JSON.stringify(avatar)
    });
}

export async function dsLop(maLop) {
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}/thanh-vien`)
}

export async function xoaTVien(maLop, mssv) {
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}/thanh-vien/${encodeURIComponent(mssv)}`, {
        method: 'DELETE',
    });
}

export async function roiLop(maLop){
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}/roi-lop`, {
        method: 'DELETE',
    });
}

export async function doiTenLop(maLop, tenLop) {
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}`, {
        method: 'PUT',
        body: JSON.stringify({ ten_lop: tenLop })
    });
}

export async function doiMaMoi(maLop) {
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}/doi-ma-moi`, {
        method: 'POST',
    });
}

export async function xoaLop(maLop) {
    return await ApiRequest(`/lop/${encodeURIComponent(maLop)}`, {
        method: 'DELETE',
    });
}

export async function capNhatHS(role, data) {
    return await ApiRequest(role === "teacher" ? `/giang-vien/me` : `/sinh-vien/me`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

export async function doiMK(mkCu, mkMoi) {
    return await ApiRequest(`/auth/doi-mat-khau`, {
        method: 'PUT',
        body: JSON.stringify({ mat_khau_cu: mkCu, mat_khau_moi: mkMoi })
    });
}

export async function taoBuoiHoc(maLop, startNow = false) {
    return await ApiRequest(`/buoi-hoc/`, {
        method: 'POST',
        body: JSON.stringify({ma_lop: maLop, bat_dau_ngay: startNow})
    });
}

export async function dsBuoiHoc(maLop) {
    return await ApiRequest(`/buoi-hoc/lop/${encodeURIComponent(maLop)}`, {
        method: 'GET'
    });
}

export async function batDau(maBuoi) {
    return await ApiRequest(`/buoi-hoc/${encodeURIComponent(maBuoi)}/bat-dau`, {
        method: 'PATCH'
    });
}

export async function ketThuc(maBuoi) {
    return await ApiRequest(`/buoi-hoc/${encodeURIComponent(maBuoi)}/ket-thuc`, {
        method: 'PATCH'
    });
}

export async function thamGia(maBuoi, soGhe) {
    return await ApiRequest(`/buoi-hoc/${encodeURIComponent(maBuoi)}/tham-gia`, {
        method: 'POST',
        body: JSON.stringify({ so_ghe: soGhe })
    });
}

export async function dsThamGia(maBuoi) {
    return await ApiRequest(`/buoi-hoc/${encodeURIComponent(maBuoi)}/thanh-vien`, {
        method: 'GET',
    });
}

export async function doiGhe(maBuoi, soGhe) {
    return await ApiRequest(`/buoi-hoc/${encodeURIComponent(maBuoi)}/doi-ghe`, {
        method: 'PATCH',
        body: JSON.stringify({ so_ghe: soGhe })
    });
}

export async function roiBuoi(maBuoi) {
    return await ApiRequest(`/buoi-hoc/${encodeURIComponent(maBuoi)}/roi`, {
        method: 'POST',
    });
}
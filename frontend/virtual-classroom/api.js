const apiOrigin = 'http://127.0.0.1:8000';
console.log('API Origin:', apiOrigin);

export async function ApiRequest(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const user = JSON.parse(localStorage.getItem('virtualClassUser'));
    if (user) headers['Authorization'] = 'Bearer ' + user.access_token;

    const response = await fetch(apiOrigin + path, { ...options, headers });
    const data = await response.json();

    if (response.status === 401) {
        localStorage.removeItem('virtualClassUser');
        location.hash = '/login';
    }

    if (!response.ok) throw new Error(data.detail);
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
    return await ApiRequest(`/lop/${maLop}`);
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
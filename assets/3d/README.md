# UIT Virtual Classroom — 3D Pixel Art Assets (`assets/3d/`)

Version: **2.0.0** · Style: **3D Pixel Art** · Runtime format: **glTF Binary (`.glb`)**

Thư mục này chứa toàn bộ tài nguyên thiết kế 3D từ Blender (môi trường lớp học, phòng học nhóm, nhân vật học sinh/giảng viên/lớp trưởng/trợ lý AI, 14 kiểu tóc modular, phụ kiện và file `.blend` gốc) phục vụ tích hợp Three.js / React Three Fiber cho dự án **UIT Virtual Classroom**.

> **Lưu ý:** Toàn bộ texture đã được đóng gói sẵn bên trong từng file `.glb` (`externalTextureDependencies: []`), và toàn bộ **26 animation clips** đã được đóng gói sẵn trong từng file nhân vật `.glb`. Backend/Frontend **không cần đọc file `.blend`** khi chạy web.

---

## 1. Cấu trúc thư mục

```text
assets/3d/
├── classroom/
│   └── main_classroom.glb               # Lớp học chính (30 chỗ ngồi, 3 camera chuẩn, 36 materials)
├── breakout-room/
│   └── breakout_room.glb                # Phòng học nhóm (6 chỗ ngồi, Group_Accent đổi màu nhóm, 3 camera)
├── characters/
│   ├── student_base.glb                 # Sinh viên nam (đồng phục mặc định, 26 animations)
│   ├── student_female.glb               # Sinh viên nữ (đồng phục mặc định, 26 animations)
│   ├── teacher.glb                      # Giảng viên (26 animations)
│   ├── class_leader.glb                 # Lớp trưởng (có băng tay, 26 animations)
│   ├── ai_assistant.glb                 # Trợ lý AI Robot (26 animations)
│   ├── accessories/
│   │   └── CHAR_Accessory_Glasses.glb   # Kính gắn vào *_Hair_Socket
│   └── hairstyles/
│       └── CHAR_Student_Hair_*.glb      # 14 kiểu tóc modular (8 nữ + 6 nam), tint qua MAT_Hair_Base
├── props/
│   └── classroom_props.glb              # Bộ nội thất/vật dụng modular (bàn, ghế, tủ sách, cây xanh)
├── blender-source/
│   ├── Main_Classroom.blend             # File Blender nguồn (chỉ dùng để chỉnh sửa trong Blender)
│   ├── Breakout_Room.blend              # File Blender nguồn
│   └── Characters.blend                 # File Blender nguồn (rig + 14 tóc + 26 animations)
├── manifest.json                        # Metadata chuẩn hóa toàn bộ asset (path, bytes, sha256, materials, animations)
└── README.md
```

---

## 2. Hướng dẫn nhanh cho Frontend (Three.js / React Three Fiber)

### 2.1. Cấu hình lọc texture Pixel Art
Giữ hiệu ứng pixel sắc nét bằng `THREE.NearestFilter`, trừ 4 material chứa nội dung chữ/logo cần giữ `THREE.LinearFilter`:

```js
import * as THREE from 'three';

const LINEAR_EXCEPTIONS = new Set([
  'MAT_UIT_Logo',
  'MAT_Slide_Main',
  'MAT_BR_Whiteboard',
  'MAT_BR_Display',
]);

export function applyPixelFiltering(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat.map) continue;
      const keepLinear = LINEAR_EXCEPTIONS.has(mat.name);
      mat.map.magFilter = keepLinear ? THREE.LinearFilter : THREE.NearestFilter;
      mat.map.minFilter = keepLinear ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter;
      mat.map.generateMipmaps = keepLinear;
      mat.map.needsUpdate = true;
    }
  });
}
```

### 2.2. Hệ thống 3 chế độ Camera (không có First-person)
- **Main Classroom (`main_classroom.glb`):** `Camera_2_5D` (`2.5D`), `Camera_Board_Focus` (`board_focus`), `Camera_Group_View` (`group_view`).
- **Breakout Room (`breakout_room.glb`):** `Camera_Group_View` (`group_view`), `Camera_Group_2_5D` (`2.5D`), `Camera_Whiteboard_Focus` (`board_focus`).
- Các node có `obj.userData.uit_cutaway === true` được ẩn ở `2.5D` / `group_view` và bật lại khi nhìn bảng (`board_focus`).

### 2.3. Nhân vật, thay tóc modular và clone Material độc lập
- Nhân vật có xương (`SkinnedMesh`): luôn clone bằng `SkeletonUtils.clone(gltf.scene)`.
- Gắn kiểu tóc từ `assets/3d/characters/hairstyles/CHAR_Student_Hair_*.glb` vào socket `Student_Hair_Socket` (hoặc tìm `obj.userData.uit_socket === 'Hair_Socket'`).
- **Bắt buộc clone `MAT_Hair_Base` trên từng avatar instance** trước khi đổi `mat.color.set(hexColor)` để đổi màu tóc của 1 sinh viên không ảnh hưởng các sinh viên khác (bỏ qua `MAT_Hair_Ribbon_*` và giữ nguyên đồng phục học sinh).
- Toàn bộ 26 animation clips (`Idle`, `Sit_Idle`, `Walk`, `Run`, `Raise_Hand`, `Talk`, `Listen`, `Write`, `Present`, `Teach`, `Celebrate`, `Sleepy`, `Think`, ...) đã sẵn trong từng character GLB.

### 2.4. Bề mặt động & đổi màu Breakout Room
- Chiếu slide / bảng trắng động bằng `THREE.CanvasTexture` (`flipY = false`, `colorSpace = THREE.SRGBColorSpace`) lên `Main_Board_Content`, `Presentation_Screen_Content`, `BR_Whiteboard_Content`, `BR_Display_Content`.
- Đổi màu từng phòng nhóm bằng cách clone và tô màu material `Group_Accent` và `Group_Accent_Carpet`.

---

## 3. Trạng thái kiểm định

| Nhóm asset | Trạng thái | Ghi chú |
|---|---|---|
| 22 GLB chuẩn v2 (Classroom, Breakout Room, 5 Characters, 14 Hairstyles, Glasses) | **Đã xác minh cấu trúc GLB, Blender round-trip QA (22/22 PASS) & kiểm thử Three.js prototype độc lập** | **Chưa kiểm thử tích hợp trong `frontend/virtual-classroom/` của repo này** |
| `props/classroom_props.glb` | **Đã xác minh cấu trúc GLB hợp lệ (48 meshes, 9 embedded textures, 0 external URI)** | **Chưa kiểm thử tích hợp web** (bộ prop v1 dùng tên material `MAT_PX_*`) |
| 3 file `.blend` (`blender-source/`) | **File nguồn Blender 5.2 hợp lệ (ZSTD)** | Chỉ dùng cho chỉnh sửa thiết kế, không dùng ở runtime web |

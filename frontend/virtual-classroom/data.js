export const frames = [
 ['login','1:101','A','Đăng nhập'],['register','1:167','A','Tạo tài khoản'],['forgot','1:239','A','Đặt lại mật khẩu'],['roles','1:288','A','Chọn vai trò'],
 ['student','1:339','B','Tổng quan sinh viên'],['prepare','1:605','B','Chuẩn bị vào lớp'],['profile','1:658','B','Hồ sơ & Avatar'],
 ['classroom','1:827','C','Lớp 2.5D'],['fpp','1:998','C','Góc nhìn thứ nhất'],['board','1:1095','C','Board Focus'],['participants','1:1206','C','Người học & giơ tay'],['chat','1:1474','C','Chat lớp & tin ghim'],['quiz','1:1653','C','Quiz trong lớp'],
 ['teacher','1:1798','D','Tổng quan giảng viên'],['classes','1:1989','D','Quản lý lớp'],['presenting','1:2196','D','Đang trình chiếu'],['monitor','1:2389','D','Theo dõi lớp'],['attendance','1:2703','D','Danh sách & điểm danh'],['quiz-editor','1:3169','D','Tạo quiz nhanh'],['announcements','1:3383','D','Thông báo'],['controls','1:3546','D','Điều khiển lớp'],
 ['groups-setup','1:3719','E','Thiết lập nhóm'],['groups-preview','1:3925','E','Xem trước phân nhóm'],['groups-manual','1:4227','E','Phân nhóm thủ công'],['groups-open','1:4528','E','Đã tạo phòng'],['group-room','1:4860','E','Phòng nhóm'],['group-presenting','1:5030','E','Trình bày trong nhóm'],['groups-monitor','1:5198','E','Theo dõi phòng nhóm'],
 ['whiteboard','1:5584','F','Bảng trắng'],['group-chat','1:5662','F','Chat nhóm'],['tasks','1:5810','F','Nhiệm vụ nhóm'],['submission','1:5981','F','Nộp kết quả'],
 ['loading','1:6158','G','Đang tải'],['empty','1:6208','G','Chưa có buổi'],['disconnected','1:6307','G','Mất kết nối'],['reconnecting','1:6324','G','Kết nối lại'],['forbidden','1:6336','G','Thiếu quyền'],['recall','1:6353','G','Xác nhận gọi về'],['webgl-error','1:6463','G','Lỗi WebGL / 2D'],['ended','1:6482','G','Kết thúc buổi']
].map(([route,id,group,title])=>({route,id,group,title}));

export const students = [
 ['Nguyễn Mai Anh','Mai Anh','A','23520101','Lớp trưởng'],['Trần Quốc Bảo','Quốc Bảo','B','23520138','Sinh viên'],['Lê Ngọc Lan','Ngọc Lan','L','23520175','Sinh viên'],['Phạm Gia Huy','Gia Huy','H','23520212','Sinh viên'],['Võ Bảo Trân','Bảo Trân','T','23520249','Sinh viên'],['Đặng Khánh Linh','Khánh Linh','L','23520286','Sinh viên'],['Hồ Minh Khoa','Minh Khoa','K','23520323','Nhóm trưởng'],['Bùi Đức Anh','Đức Anh','A','23520360','Sinh viên'],['Đỗ Phương Vy','Phương Vy','V','23520397','Sinh viên'],['Ngô Hải Yến','Hải Yến','Y','23520434','Sinh viên'],['Dương Tuấn Kiệt','Tuấn Kiệt','K','23520471','Sinh viên'],['Nguyễn Thanh Tâm','Thanh Tâm','T','23520508','Sinh viên'],['Huỳnh Hoàng Nam','Hoàng Nam','N','23520545','Sinh viên'],['Phan Thu Hà','Thu Hà','H','23520619','Sinh viên'],['Trần Nhật Minh','Nhật Minh','M','23520582','Sinh viên'],['Lê Kim Ngân','Kim Ngân','N','23520656','Sinh viên'],['Trần Thảo Nguyên','Thảo Nguyên','N','23520693','Sinh viên'],['Võ Tường Vi','Tường Vi','V','23520730','Sinh viên'],['Châu Thành Đạt','Thành Đạt','Đ','23520767','Sinh viên'],['Nguyễn Hồng Nhung','Hồng Nhung','N','23520804','Sinh viên'],['Trần Hữu Phước','Hữu Phước','P','23520841','Sinh viên'],['Lê Bích Ngọc','Bích Ngọc','N','23520878','Sinh viên'],['Nguyễn Quang Vinh','Quang Vinh','V','23520915','Sinh viên'],['Lê Ngọc Trâm','Ngọc Trâm','T','23520952','Sinh viên'],['Trần Anh Khoa','Anh Khoa','K','23520989','Sinh viên'],['Lê Diệu Linh','Diệu Linh','L','23521026','Sinh viên'],['Nguyễn Mỹ Duyên','Mỹ Duyên','D','23521063','Sinh viên'],['Lê Minh Quân','Minh Quân','Q','23521100','Sinh viên'],['Trần Trí Dũng','Trí Dũng','D','23521137','Sinh viên'],['Nguyễn Gia Bảo','Gia Bảo','B','23521174','Sinh viên']
].map(([name,short,initial,id,role],i)=>({name,short,initial,id,role,color:['#2f6bff','#19bfa7','#f47b64','#8960ee','#e7a62e','#4e8aeb'][i%6],participation:[92,78,85,64,88,71,95,59,82,76,67][i%11],email:id+'@gm.uit.edu.vn'}));
export const topics=['Ứng dụng của BST','Cài đặt thao tác chèn','Xóa nút có 2 con','Cân bằng cây (AVL)','Duyệt cây & ứng dụng','So sánh BST và Hash'];
export function defaultGroups(){
 return [[6,13,2,9,0],[1,10,15,7,14],[3,16,17,8,18],[4,19,20,11,21],[5,22,23,12,24],[25,26,27,28,29]].map((ids,i)=>({id:i+1,topic:topics[i],members:ids.map(n=>students[n].id),leader:students[ids[0]].id}));
}
export const classMessages=[
 {name:'ThS. Nguyễn Ngọc Hân',initial:'H',role:'Giảng viên',time:'08:02',text:'📌 Các em xem lại slide 7: vì sao tìm kiếm trên BST cân bằng chỉ mất O(log n)?'},
 {name:'Nguyễn Mai Anh',initial:'A',role:'Lớp trưởng',time:'08:03',text:'Dạ vì mỗi bước so sánh loại được một nửa số nút còn lại ạ.'},
 {event:true,text:'Trần Quốc Bảo đã giơ tay'},
 {name:'Trần Quốc Bảo',initial:'B',time:'08:04',text:'Nếu chèn dãy đã sắp xếp thì cây bị suy biến thành danh sách đúng không cô?'},
 {name:'ThS. Nguyễn Ngọc Hân',initial:'H',role:'Giảng viên',time:'08:05',text:'Đúng rồi, khi đó h = n. Bài sau mình học AVL để khắc phục.'},
 {name:'Bạn',initial:'H',time:'08:06',text:'Em hỏi thêm: duyệt LNR luôn cho dãy tăng dần phải không ạ?',own:true}
];
export const groupMessages=[
 {name:'Hồ Minh Khoa',initial:'K',role:'Nhóm trưởng',time:'08:40',text:'Mình chia: Minh tìm tài liệu, Lan vẽ sơ đồ, An code demo, Hà làm slide nhé.'},
 {name:'Lê Ngọc Lan',initial:'L',time:'08:42',text:'Ok, mình vẽ quá trình chèn 10 phần tử trên bảng trắng.'},
 {event:true,text:'Giảng viên: “Còn 10 phút, các nhóm chuẩn bị kết luận.”'},
 {name:'Bạn',initial:'H',time:'08:45',text:'Slide kết luận mình để ở mục Tệp nhé 📎',own:true}
];
export const initialTasks=[
 {id:1,title:'Viết hàm deleteNode cho trường hợp 2 con',tag:'Code',owner:'An',status:'todo'},
 {id:2,title:'Chuẩn bị 3 slide kết luận',tag:'Slide',owner:'Hà',status:'todo'},
 {id:3,title:'Vẽ sơ đồ chèn 10 phần tử',tag:'Sơ đồ',owner:'Lan',status:'doing'},
 {id:4,title:'Demo tra cứu từ điển',tag:'Code',owner:'An',status:'doing'},
 {id:5,title:'Tìm 3 ứng dụng thực tế',tag:'Nghiên cứu',owner:'Minh',status:'done'},
 {id:6,title:'Phân công nhiệm vụ',tag:'Nhóm trưởng',owner:'Khoa',status:'done'}
];

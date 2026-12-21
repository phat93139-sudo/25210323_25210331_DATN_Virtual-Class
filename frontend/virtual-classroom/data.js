export const frames = [
 ['login','16:3','A','01 · Đăng nhập'],['register','16:8','A','02 · Đăng ký'],['forgot','16:11','A','03 · Quên mật khẩu'],['roles','16:13','A','04 · Chọn vai trò'],
 ['student','16:19','B','05 · Tổng quan sinh viên'],['prepare','16:27','B','06 · Phòng chờ'],['profile','16:31','B','13 · Hồ sơ sinh viên'],['messages','16:39','B','49 · Tin nhắn lớp học'],
 ['avatar-studio','16:42','B','58 · Studio Chọn Avatar 3D Pixel'],['recordings','16:45','B','46 · Thư viện Bản ghi (3D Pixel)'],['recording-player','16:48','B','48 · Trình phát Bản ghi (3D Pixel)'],
 ['classroom','16:52','C','07 · Lớp học · 2.5D'],['fpp','16:63','C','08 · Lớp học · Góc nhìn thứ nhất'],['board','16:72','C','09 · Board Focus'],['participants','16:81','C','10 · Bảng tương tác sinh viên'],['chat','16:91','C','11 · Chat lớp học'],['quiz','16:101','C','12 · Tham gia Quiz'],['student-slides','16:111','C','09b · Trình chiếu Slide PPT (Sinh viên)'],
 ['teacher','16:115','D','14 · Tổng quan giảng viên'],['classes','16:128','D','15 · Quản lý lớp học'],['presenting','16:139','D','16 · Giao diện trình chiếu'],['monitor','16:146','D','17 · Theo dõi lớp học'],['attendance','16:152','D','18 · Danh sách & điểm danh'],['quiz-editor','16:158','D','19 · Tạo quiz'],['announcements','16:165','D','20 · Thông báo lớp'],['controls','16:171','D','21 · Bảng điều khiển giảng viên'],['teacher-messages','16:182','D','55 · Tin nhắn giảng viên'],['teacher-board','16:185','D','22 · Bảng tương tác giảng viên'],
 ['groups-setup','16:189','E','22 · Cấu hình thảo luận nhóm'],['groups-preview','16:197','E','23 · Chia nhóm ngẫu nhiên'],['groups-manual','16:205','E','24 · Phân nhóm kéo-thả'],['groups-open','16:212','E','25 · Tổng quan nhóm'],['group-room','16:225','E','26 · Không gian nhóm'],['group-presenting','16:234','E','30 · Nhóm trình bày'],['groups-monitor','16:243','E','32 · Giảng viên theo dõi các nhóm'],
 ['whiteboard','16:257','F','27 · Bảng trắng nhóm'],['group-chat','16:259','F','28 · Chat nhóm'],['tasks','16:267','F','29 · Bảng nhiệm vụ nhóm'],['submission','16:275','F','31 · Nộp bài nhóm'],
 ['loading','16:283','G','33 · Đang tải'],['empty','16:284','G','34 · Trạng thái trống'],['disconnected','16:292','G','35 · Mất kết nối'],['reconnecting','16:295','G','36 · Đang kết nối lại'],['forbidden','16:297','G','37 · Không có quyền'],['recall','16:299','G','38 · Hộp thoại xác nhận'],['webgl-error','16:309','G','39 · Lỗi'],['ended','16:310','G','40 · Buổi học kết thúc']
].map(([route,id,group,title])=>({route,id,group,title}));
export const extraRoutes=['schedule','student-quiz','recording-list','materials','grading','my-classes', 'class-detail'];
export const teacherRoutes=['teacher','classes','presenting','monitor','attendance','quiz-editor','announcements','controls','teacher-messages','teacher-board','groups-setup','groups-preview','groups-manual','groups-open','groups-monitor','recall','materials','grading'];

export const slides=[
 ['Nội dung','Tổng quan buổi 11'],['Chương 1','Ôn tập cây nhị phân'],['Chương 2','Định nghĩa BST'],['Chương 3','Biểu diễn nút'],['Chương 4','Tìm kiếm trên BST'],['Chương 5','Duyệt cây'],['Giải thuật Chèn (Insert) Node','Chương 6'],['Chương 7','Xóa nút lá'],['Ứng dụng Thực tế','Chương 8'],['Chương 9','Xóa nút có 2 con'],['Chương 10','Độ phức tạp'],['Chương 11','Cây suy biến'],['Chương 12','Giới thiệu AVL'],['Bài tập','Luyện tập tại lớp'],['Tổng kết','Câu hỏi & thảo luận']
].map(([title,sub],i)=>({index:i+1,title,sub}));

export const recordingClasses=[
 {code:'IT003.P12',title:'Cấu trúc dữ liệu và giải thuật',teacher:'ThS. Nguyễn Ngọc Hân',total:9,ready:8,watched:1,cover:'df311.png'},
 {code:'IT008.P21',title:'Lập trình trực quan',teacher:'TS. Lê Hoàng Phúc',total:10,ready:9,watched:0,cover:'79a7a.png'},
 {code:'SS004.P13',title:'Kỹ năng nghề nghiệp',teacher:'ThS. Vũ Thanh Tùng',total:0,ready:0,watched:0,cover:'79a7a.png'},
 {code:'MA006.P15',title:'Giải tích',teacher:'TS. Đỗ Thị Mai',total:10,ready:10,watched:0,cover:'79a7a.png'}
];

export const recordings=[
 {id:11,title:'Cây nhị phân tìm kiếm',date:'11/11/2026',duration:11520,ready:false},
 {id:10,title:'Bài 4 · Cây và cây nhị phân (phần 2)',date:'10/11/2026',duration:11640,ready:true},
 {id:9,title:'Bảng băm',date:'03/11/2026',duration:10680,ready:true}
];

export const recordingChapters=[
 [0,'Mở đầu và điểm danh'],[931,'Ôn lại buổi trước'],[2328,'Bài 4 · Cây và cây nhị phân (phần 2)'],
 [6984,'Hoạt động và quiz trên lớp'],[10476,'Tổng kết và dặn dò']
];

export const avatarCategories=['Tất cả','Sinh viên UIT','Đồng phục & Phong cách','Giảng viên','Robot & Mascot UIT'];
export const avatarPresets=[
    { name: 'Kiểu A · Nam sinh viên C++', title: 'Kiểu A · Nam sinh viên UIT', tag: 'Nam sinh', categories: [1, 2], position: 58.9, model:'student_base' },
 {name:'Kiểu B · Nữ kính',title:'Kiểu B · Nữ sinh viên UIT',tag:'Nữ sinh',categories:[1,2],position:76.7,model:'student_female'},
 {name:'Kiểu C · Nữ',title:'Kiểu C · Nữ sinh viên UIT',tag:'Nữ sinh',categories:[1,2],position:94.6,model:'student_female'},
 {name:'Lớp trưởng',title:'Kiểu E · Lớp trưởng',tag:'Lớp trưởng',categories:[1,2],position:23.1,model:'student_base'},
 {name:'Nhóm trưởng',title:'Kiểu F · Nhóm trưởng',tag:'Nhóm trưởng',categories:[1,2],position:41,model:'student_base'},
 {name:'Giảng viên',title:'Giảng viên nữ UIT',tag:'Giảng viên',categories:[3],position:5.4,model:'teacher'},
 {name:'Kiểu D',title:'Kiểu D · Nữ sinh viên UIT',tag:'Nữ sinh',categories:[1,2],model:'student_female'},
 {name:'Trợ lý lớp học',title:'Trợ lý lớp học UIT',tag:'Robot',categories:[4]}
];
export const hairIds = {
    'Tóc ngắn': 'hair_short', 'Bob': 'hair_bob', 'Ngang vai': 'hair_shoulder',
    'Tóc dài': 'hair_long', 'Đuôi ngựa': 'hair_ponytail', 'Hai bên': 'hair_twintails',
    'Mái bằng': 'hair_straightbangs', 'Mái lệch': 'hair_sidebangs', 'Nam ngắn': 'hair_maleshort',
    'Layer': 'hair_layered', 'Xoăn': 'hair_curly', 'Hai mái': 'hair_curtaintwopart',
    'Vuốt ngược': 'hair_slickback', 'Nam rẽ ngôi': 'hair_malesidepart'
};
export const avatarHair=['Tóc ngắn','Bob','Ngang vai','Tóc dài','Đuôi ngựa','Hai bên','Mái bằng','Mái lệch','Nam ngắn','Layer','Xoăn','Hai mái','Vuốt ngược','Nam rẽ ngôi'];
export const hairColors=['#242528','#453024','#8b603e','#e6c15d','#e4eaf5','#c83e48','#9299a8','#ee749c','#3677ed','#ab7bec'];
export const insertCode=`Node* insert(Node* root, int key) {
    if (!root) return new Node(key);
    if (key < root->key)
        root->pLeft = insert(root->pLeft, key);
    else if (key > root->key)
        root->pRight = insert(root->pRight, key);
    return root;
}

Node* search(Node* root, int key) {
    if (!root || root->key == key) return root;
    if (key < root->key) return search(root->pLeft, key);
    return search(root->pRight, key);
}`;

export const conversations={
 student:[
  {id:'it003-p12',code:'IT',color:'#2457e6',title:'IT003.P12 · Cấu trúc dữ liệu và giải thuật',from:'Hân',preview:'Bài tập lớn nộp theo nhóm…',time:'08:07',unread:2,pinned:true,live:true},
  {id:'it008-p21',code:'IT',color:'#64748b',title:'IT008.P21 · Lập trình trực quan',from:'Lan',preview:'Dạ em đã cập nhật lịch…',time:'13:05',unread:0,pinned:true},
  {id:'ss004-p13',code:'SS',color:'#64748b',title:'SS004.P13 · Kỹ năng nghề nghiệp',from:'Anh',preview:'Lớp kỹ năng học trực tuyến…',time:'09:00',unread:0,pinned:true},
  {id:'ma006-p15',code:'MA',color:'#64748b',title:'MA006.P15 · Giải tích',from:'Mai',preview:'Nhắc nhở: Buổi 11 ngày…',time:'07:30',unread:0,pinned:true}
 ],
 teacher:[
  {id:'it003-p11',code:'IT',color:'#64748b',title:'IT003.P11 · Cấu trúc dữ liệu và giải thuật',from:'Hân',preview:'Lớp chiều Thứ Năm…',time:'15:30',unread:1,pinned:true},
  {id:'it003-p12',code:'IT',color:'#2457e6',title:'IT003.P12 · Cấu trúc dữ liệu và giải thuật',from:'Hân',preview:'Bài tập lớn nộp theo nhóm…',time:'08:07',unread:2,pinned:true,live:true},
  {id:'it003-p13',code:'IT',color:'#64748b',title:'IT003.P13 · Cấu trúc dữ liệu và giải thuật',from:'Hân',preview:'Chào lớp P13! Buổi học…',time:'07:30',unread:0,pinned:true}
 ]
};
export const classThread=[
 {name:'ThS. Nguyễn Ngọc Hân',initial:'H',color:'#10265a',role:'Giảng viên',time:'08:00',pinned:true,text:'Chào cả lớp! Hôm nay chúng ta học tiếp phần Cây nhị phân tìm kiếm (BST). Các em chuẩn bị slide nhé.',teacher:true},
 {name:'Nguyễn Mai Anh',initial:'A',color:'#2457e6',role:'Sinh viên',time:'08:02',text:'Dạ chúng em đã tải slide M1 trên hệ thống rồi ạ.'},
 {name:'Trần Quốc Bảo',initial:'B',color:'#475569',role:'Sinh viên',time:'08:05',text:'Cô ơi, bài tập lớn tuần 11 nộp nhóm hay cá nhân ạ?'},
 {name:'ThS. Nguyễn Ngọc Hân',initial:'H',color:'#10265a',role:'Giảng viên',time:'08:07',text:'Bài tập lớn nộp theo nhóm, hạn cuối 23:59 Chủ Nhật tuần này các em nhé.',teacher:true}
];
export const sharedFiles=[['Slide_Buoi11_CayBST.pdf','2.4MB'],['DeCuongChiTiet_IT003.pdf','1.1MB'],['BaiTap_Tuan11.docx','340KB']];
export const quickTemplates=['Nhắc nộp bài W12','Link Slide Buổi 11','Thông báo lịch học bù'];

export const students = [
 ['Nguyễn Mai Anh','Mai Anh','A','23520101','Sinh viên'],['Trần Quốc Bảo','Quốc Bảo','B','23520138','Sinh viên'],['Lê Ngọc Lan','Ngọc Lan','L','23520175','Sinh viên'],['Phạm Gia Huy','Gia Huy','H','23520212','Sinh viên'],['Võ Bảo Trân','Bảo Trân','T','23520249','Sinh viên'],['Đặng Khánh Linh','Khánh Linh','L','23520286','Sinh viên'],['Hồ Minh Khoa','Minh Khoa','K','23520323','Sinh viên'],['Bùi Đức Anh','Đức Anh','A','23520360','Sinh viên'],['Đỗ Phương Vy','Phương Vy','V','23520397','Sinh viên'],['Ngô Hải Yến','Hải Yến','Y','23520434','Sinh viên'],['Dương Tuấn Kiệt','Tuấn Kiệt','K','23520471','Sinh viên'],['Nguyễn Thanh Tâm','Thanh Tâm','T','23520508','Sinh viên'],['Huỳnh Hoàng Nam','Hoàng Nam','N','23520545','Sinh viên'],['Phan Thu Hà','Thu Hà','H','23520619','Sinh viên'],['Trần Nhật Minh','Nhật Minh','M','23520582','Sinh viên'],['Lê Kim Ngân','Kim Ngân','N','23520656','Sinh viên'],['Trần Thảo Nguyên','Thảo Nguyên','N','23520693','Sinh viên'],['Võ Tường Vi','Tường Vi','V','23520730','Sinh viên'],['Châu Thành Đạt','Thành Đạt','Đ','23520767','Sinh viên'],['Nguyễn Hồng Nhung','Hồng Nhung','N','23520804','Sinh viên'],['Trần Hữu Phước','Hữu Phước','P','23520841','Sinh viên'],['Lê Bích Ngọc','Bích Ngọc','N','23520878','Sinh viên'],['Nguyễn Quang Vinh','Quang Vinh','V','23520915','Sinh viên'],['Lê Ngọc Trâm','Ngọc Trâm','T','23520952','Sinh viên'],['Trần Anh Khoa','Anh Khoa','K','23520989','Sinh viên'],['Lê Diệu Linh','Diệu Linh','L','23521026','Sinh viên'],['Nguyễn Mỹ Duyên','Mỹ Duyên','D','23521063','Sinh viên'],['Lê Minh Quân','Minh Quân','Q','23521100','Sinh viên'],['Trần Trí Dũng','Trí Dũng','D','23521137','Sinh viên'],['Nguyễn Gia Bảo','Gia Bảo','B','23521174','Sinh viên']
].map(([name,short,initial,id,role],i)=>({name,short,initial,id,role,color:['#2f6bff','#19bfa7','#f47b64','#8960ee','#e7a62e','#4e8aeb'][i%6],participation:[92,78,85,64,88,71,95,59,82,76,67][i%11],email:id+'@gm.uit.edu.vn'}));
export const topics=['Ứng dụng của BST','Cài đặt thao tác chèn','Xóa nút có 2 con','Cân bằng cây (AVL)','Duyệt cây & ứng dụng','So sánh BST và Hash'];
export function defaultGroups(){
 return [[6,13,2,9,0],[1,10,15,7,14],[3,16,17,8,18],[4,19,20,11,21],[5,22,23,12,24],[25,26,27,28,29]].map((ids,i)=>({id:i+1,topic:topics[i],members:ids.map(n=>students[n].id)}));
}
export const classMessages=[
 {name:'ThS. Nguyễn Ngọc Hân',initial:'H',role:'Giảng viên',time:'08:02',text:'📌 Các em xem lại slide 7: vì sao tìm kiếm trên BST cân bằng chỉ mất O(log n)?'},
 {name:'Nguyễn Mai Anh',initial:'A',time:'08:03',text:'Dạ vì mỗi bước so sánh loại được một nửa số nút còn lại ạ.'},
 {event:true,text:'Trần Quốc Bảo đã giơ tay'},
 {name:'Trần Quốc Bảo',initial:'B',time:'08:04',text:'Nếu chèn dãy đã sắp xếp thì cây bị suy biến thành danh sách đúng không cô?'},
 {name:'ThS. Nguyễn Ngọc Hân',initial:'H',role:'Giảng viên',time:'08:05',text:'Đúng rồi, khi đó h = n. Bài sau mình học AVL để khắc phục.'},
 {name:'Bạn',initial:'H',time:'08:06',text:'Em hỏi thêm: duyệt LNR luôn cho dãy tăng dần phải không ạ?',own:true}
];
export const groupMessages=[
 {name:'Hồ Minh Khoa',initial:'K',time:'08:40',text:'Mình chia: Minh tìm tài liệu, Lan vẽ sơ đồ, An code demo, Hà làm slide nhé.'},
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
 {id:6,title:'Phân công nhiệm vụ',tag:'Tổ chức',owner:'Khoa',status:'done'}
];

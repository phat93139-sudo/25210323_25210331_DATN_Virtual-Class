import {students} from './data.js';
const normalize=s=>String(s??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/[\s_-]/g,'');
export async function readGroupFile(file){
 if(file.size>5*1024*1024)throw Error('File phân nhóm tối đa 5 MB.');
 const ext=file.name.split('.').pop().toLowerCase();
 if(!['csv','xlsx'].includes(ext))throw Error('Chọn file .xlsx hoặc .csv.');
 if(!window.XLSX)throw Error('Chưa tải được bộ đọc Excel. Hãy tải lại trang.');
 const workbook=ext==='csv'
  ?window.XLSX.read(await file.text(),{type:'string',raw:true})
  :window.XLSX.read(await file.arrayBuffer(),{type:'array',raw:true});
 if(!workbook.SheetNames.length)throw Error('File không có sheet dữ liệu.');
 const rows=window.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]],{header:1,raw:false,defval:'',blankrows:false});
 if(rows.length<2)throw Error('File cần có hàng tiêu đề và ít nhất một sinh viên.');
 if(rows.length>1001)throw Error('File vượt quá 1.000 dòng.');
 const head=rows[0].map(normalize);
 const idColumn=head.findIndex(h=>['mssv','masinhvien','studentid'].includes(h));
 const emailColumn=head.findIndex(h=>['email','emaillogin','emaildangnhap'].includes(h));
 const groupColumn=head.findIndex(h=>['nhom','group','groupname','tennhom'].includes(h));
 if(groupColumn<0||(idColumn<0&&emailColumn<0))throw Error('Thiếu cột MSSV hoặc Email và cột Nhóm.');
 const errors=[],seen=new Set(),groups=new Map();
 rows.slice(1).forEach((row,index)=>{
  const line=index+2;
  const id=idColumn<0?'':String(row[idColumn]??'').trim();
  const email=emailColumn<0?'':String(row[emailColumn]??'').trim().toLowerCase();
  const group=String(row[groupColumn]??'').trim();
  if(!id&&!email){errors.push(`Dòng ${line}: thiếu MSSV/Email.`);return;}
  if(!group){errors.push(`Dòng ${line}: thiếu nhóm.`);return;}
  const student=students.find(s=>id?s.id===id:s.email.toLowerCase()===email);
  if(!student){errors.push(`Dòng ${line}: ${id||email} không có trong danh sách lớp demo.`);return;}
  if(email&&student.email.toLowerCase()!==email){errors.push(`Dòng ${line}: email không khớp MSSV ${id}.`);return;}
  if(seen.has(student.id)){errors.push(`Dòng ${line}: ${student.id} xuất hiện nhiều lần.`);return;}
  seen.add(student.id);
  if(!groups.has(group))groups.set(group,{id:groups.size+1,topic:group,members:[],leader:student.id});
  groups.get(group).members.push(student.id);
 });
 if(groups.size>30)errors.push('Tối đa 30 nhóm cho lớp demo.');
 return {groups:[...groups.values()],errors,assigned:seen.size,unassigned:students.length-seen.size};
}

export function groupTemplate(){return '\ufeffMSSV,Email,Nhóm,Họ tên\r\n'+students.map((s,i)=>`${s.id},${s.email},Nhóm ${Math.floor(i/5)+1},${s.name}`).join('\r\n')}

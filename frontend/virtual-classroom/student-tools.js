import {avatarCategories,avatarHair,avatarPresets,hairColors,recordingChapters,recordingClasses,recordings} from './data.js';
import {asset,button as b,card,esc,icon,link,logoMark,pill,toggle} from './ui.js';
import {shell} from './screens.js';

function avatarPreview(preset){
 const style=preset.position===undefined?'':` style="background-image:url('${asset('0b7ca.png')}');--avatar-position:${preset.position}%"`;
 return `<span class="avatar-art" aria-hidden="true"${style}></span>`;
}

export function avatarStudio({state:s}){
 const selected=avatarPresets.find(p=>p.name===s.avatarStyle)||avatarPresets[0];
 const displayed=avatarPresets.filter(p=>!s.avatarCategory||p.categories.includes(s.avatarCategory));
 const preview=displayed.includes(selected)?selected:displayed[0];
 return `<main class="avatar-studio">
  <header class="studio-header">
   ${logoMark()}<div class="grow"><h1>Studio Chọn Avatar Sinh Viên · UIT Virtual Classroom</h1><p>Kho nhân vật cho lớp học ảo UIT</p></div>
   ${link('Quay lại phòng chờ','prepare','ghost small','back')}${link('Tổng quan','student','ghost small','home')}
  </header>
  <div class="studio-layout">
   <div class="studio-catalog">
    <nav class="studio-filters" aria-label="Loại nhân vật">${avatarCategories.map((name,i)=>b(name,'avatar-category:'+i,(s.avatarCategory===i?'primary':'ghost')+' small','',`aria-pressed="${s.avatarCategory===i}"`)).join('')}</nav>
    <section class="studio-preview" aria-label="Xem trước nhân vật">
     ${b('','avatar-cycle:-1','ghost icon-only studio-prev','back','aria-label="Nhân vật trước"')}
     ${avatarPreview(preview)}
     <div class="row wrap">${pill('3D · '+esc(preview.tag),'blue')}${preview===selected?pill('✓ Đang chọn cho bạn','green'):b('Chọn nhân vật','avatar:'+preview.name,'primary small')}</div>
     <h2>${esc(preview.title)}</h2><p>Nhân vật đại diện trong lớp học ảo UIT.</p>
     ${b('','avatar-cycle:1','ghost icon-only studio-next','arrow','aria-label="Nhân vật sau"')}
    </section>
    <section class="studio-shelf">
     <div class="row between wrap"><h2>Danh sách nhân vật (${displayed.length})</h2><small>Chọn nhân vật phù hợp với bạn</small></div>
     <div class="studio-options">${displayed.map(p=>b(`${avatarPreview(p)}<strong>${esc(p.title)}</strong><small>3D · ${esc(p.tag)}</small>`,'avatar:'+p.name,'studio-option '+(p===selected?'selected':''),'',`aria-pressed="${p===selected}"`)).join('')}</div>
    </section>
   </div>
   <aside class="studio-settings">
    <h2>Tùy biến tóc & ngoại hình 3D Pixel</h2><p>Đồng phục sinh viên UIT · Phan Thu Hà (23520619)</p>
    <h3>Kiểu tóc</h3><div class="studio-hair">${avatarHair.map(h=>b(esc(h),'avatar-hair:'+h,s.hair===h?'small active':'small','',`aria-pressed="${s.hair===h}"`)).join('')}</div>
    <h3>Màu tóc</h3><div class="studio-colors">${hairColors.map((color,i)=>b('','hair-color:'+color,'color-choice '+(s.hairColor===color?'selected':''),'',`style="--choice:${color}" aria-label="Màu tóc ${i+1}" aria-pressed="${s.hairColor===color}"`)).join('')}</div>
    <h3>Phụ kiện kính mắt</h3>${toggle('avatar-glasses',s.glasses,'Kính cận sinh viên UIT')}
    <label class="field"><span>Tư thế ngồi học mặc định</span><select name="avatar-pose">${['Lắng nghe','Ghi chép','Thảo luận'].map(p=>`<option ${s.avatarPose===p?'selected':''}>${p}</option>`).join('')}</select></label>
    <div class="studio-note">${icon('info')}<span>Tùy chọn được lưu trong phiên này. Ảnh xem trước giữ nguyên trang phục và kiểu tóc của mẫu.</span></div>
    ${link('Tiếp tục vào lớp học','prepare','ghost wide','enter')}
   </aside>
  </div>
 </main>`;
}

export function recordingClass(code){
 return recordingClasses.find(c=>c.code===code)||recordingClasses[0];
}

export function currentRecording(id){
 return recordings.find(r=>r.id===id&&r.ready)||recordings[1];
}

export function recordingTime(seconds){
 const whole=Math.max(0,Math.floor(seconds));
 const minutes=Math.floor(whole/60);
 const hours=Math.floor(minutes/60);
 const sec=String(whole%60).padStart(2,'0');
 return hours?`${hours}:${String(minutes%60).padStart(2,'0')}:${sec}`:`${minutes}:${sec}`;
}

export function recordingLibrary(ctx){
 const courseCard=c=>{
  const percent=c.ready?Math.round(c.watched/c.ready*100):0;
  return `<article class="card recording-course" data-recording-course>
   <div class="recording-course-cover"><img src="${asset(c.cover)}" alt=""><div class="row between">${pill(c.code,'blue')}${pill(c.ready+' bản ghi sẵn sàng',c.ready?'live':'')}</div></div>
   <div class="recording-course-info"><h3>${c.title}</h3><p class="row muted">${icon('profile')}${c.teacher}</p>
    <div class="recording-counts"><span>Tổng số buổi đã ghi: <b>${c.total} buổi</b></span><span>Sẵn sàng: <b>${c.ready} video</b></span></div>
    <div class="row between muted"><small>Tiến độ xem bài giảng</small><b>${percent}% (${c.watched}/${c.ready})</b></div>
    <progress aria-label="Tiến độ xem bài giảng" max="100" value="${percent}"></progress>
    ${b('Xem danh sách bản ghi','recording-class:'+c.code,'primary wide','video')}
   </div>
  </article>`;
 };
 const body=`<section class="card recordings-library">
  <header class="row between wrap">
   <div><div class="row wrap">${pill('Thư viện bản ghi','blue')}${pill('Cấp 1: Danh sách lớp học','blue')}</div>
    <h2>Danh sách lớp học có bản ghi</h2><p class="muted">Chọn lớp học để tìm buổi học đã ghi hình, tài liệu bài giảng và xem lại nội dung.</p></div>
   <label class="search">${icon('search')}<input type="search" name="recording-search" aria-label="Tìm lớp có bản ghi" placeholder="Tìm theo mã môn, tên môn, giảng viên"></label>
  </header>
  <div class="grid3">${recordingClasses.map(courseCard).join('')}</div>
  <p class="recording-empty muted" hidden>Không tìm thấy lớp phù hợp.</p>
 </section>`;
 return shell(ctx,'Bản ghi buổi học',body,'HK1 2026–2027 · 27 bản ghi xem được · 4 lớp');
}

export function recordingList(ctx){
 const course=recordingClass(ctx.state.recordingClass);
 const list=course.code===recordingClasses[0].code?recordings:[];
 const items=list.map(r=>card('',`<div class="recording-thumb"><img src="${asset(course.cover)}" alt="">${icon('video')}</div>
  <h2>Buổi ${r.id} · ${r.title}</h2><p class="muted small-text">${r.date} · ${recordingTime(r.duration)}</p>
  <div class="row between">${pill(r.ready?'Sẵn sàng':'Đang xử lý',r.ready?'green':'amber')}${b(r.ready?'Xem lại':'Chờ xử lý','play-recording:'+r.id,'small',r.ready?'play':'',r.ready?'':'disabled')}</div>`,'','recording-card')).join('');
 const empty=course.ready?'Thư viện demo chỉ có nội dung xem thử của lớp IT003.P12.':'Lớp này chưa có bản ghi.';
 return shell(ctx,'Bản ghi buổi học',`<div class="stack">${link('Quay lại thư viện bản ghi','recordings','ghost small','back')}
  <h2>${course.code} · ${course.title}</h2>${items?`<div class="grid3">${items}</div>`:card('',`<p class="muted">${empty}</p>`)}</div>`,course.teacher);
}

export function recordingPlayer(ctx){
 const {state:s}=ctx;
 const course=recordingClasses[0];
 const lesson=currentRecording(s.recordingId);
 const hasChapters=lesson.id===10;
 const time=recordingTime(s.recordingPosition);
 const toggleLabel=s.recordingPlaying?'Tạm dừng':'Phát bản ghi';
 const details=[['Mã bản ghi',`R-${course.code}#${lesson.id}`],['Lớp · buổi',`${course.code} · buổi ${lesson.id}`],['Ngày ghi',lesson.date],['Thời lượng',recordingTime(lesson.duration)],['Quyền xem',`Thành viên lớp ${course.code}`]];
 const body=`<div class="recording-player">
  ${link('Quay lại danh sách buổi của lớp · '+course.code,'recording-list','ghost small','back')}
  <div class="recording-player-grid">
   <div class="stack">
    <section class="recording-stage" aria-label="Trình phát bản ghi" tabindex="0">
     <div class="recording-poster"><img src="${asset(course.cover)}" alt="Hình minh họa lớp học ${course.code}">
      ${pill('Bản ghi mẫu: chưa có tệp video, trình phát chỉ mô phỏng thời gian.','amber')}
      ${s.recordingPlaying?'':b('','recording-toggle','primary icon-only','play','aria-label="Phát bản ghi"')}</div>
     <div class="recording-controls">
      <input type="range" name="recording-position" aria-label="Vị trí phát" min="0" max="${lesson.duration}" step="1" value="${Math.floor(s.recordingPosition)}">
      <div class="row wrap">
       ${b(s.recordingPlaying?'Ⅱ':'▷','recording-toggle','ghost small','',`aria-label="${toggleLabel}"`)}
       ${b('−10','recording-skip:-10','ghost small','','aria-label="Lùi 10 giây"')}${b('+10','recording-skip:10','ghost small','','aria-label="Tiến 10 giây"')}
       <span class="grow"><time data-recording-time>${time}</time> / ${recordingTime(lesson.duration)}</span>
       ${b(s.recordingMuted?'Tắt tiếng':'Âm lượng','recording-mute','ghost small','speaker',`aria-pressed="${s.recordingMuted}"`)}
       <select name="recording-speed" aria-label="Tốc độ phát">${[0.5,1,1.25,1.5,2].map(rate=>`<option value="${rate}" ${s.recordingSpeed===rate?'selected':''}>${rate}×</option>`).join('')}</select>
       ${b('','recording-fullscreen','ghost small icon-only','fullscreen','aria-label="Toàn màn hình"')}
      </div>
     </div>
    </section>
    <p class="small-text muted">Phím tắt khi chọn trình phát: Space phát/tạm dừng · ←/→ lùi/tiến 10 giây · M tắt tiếng · F toàn màn hình.</p>
    ${card('',`<div class="row wrap">${pill(course.code,'blue')}${pill('Xem được','green')}</div><h2>Buổi ${lesson.id} · ${lesson.title}</h2>
     <p class="muted small-text">${course.title} · ${lesson.date} · ${course.teacher}</p>
     ${hasChapters?b('Buổi trước · Buổi 9','play-recording:9','small','back'):b('Buổi sau · Buổi 10','play-recording:10','small','arrow')}`,'','recording-description')}
   </div>
   <aside class="stack">
    ${card('Mục lục',hasChapters?`<div class="recording-chapters">${recordingChapters.map(([at,label])=>b(`<time>${recordingTime(at)}</time><span>${label}</span>`,'recording-seek:'+at,'ghost')).join('')}</div>`:'<p class="muted">Buổi này chưa có mục lục.</p>')}
    ${card('Slide và tài liệu của buổi',hasChapters?`<p>Slide Bài 4 · Cây và cây nhị phân</p>${b('Xem slide mẫu','preview-slide','small','document')}`:'<p class="muted">Buổi này chưa có tài liệu.</p>')}
    ${card('Thông tin bản ghi',`<dl class="recording-meta">${details.map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('')}</dl>`)}
   </aside>
  </div>
 </div>`;
 return shell(ctx,'Bản ghi buổi học',body,`${course.code} · Buổi ${lesson.id} · ${lesson.date}`);
}

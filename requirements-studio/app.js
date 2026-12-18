(() => {
  'use strict';
  const M=RequirementsModel,$=id=>document.getElementById(id),storageKey='requirements-studio-v1';
  let state=M.empty(),selected=null,saveTimer,toastTimer,canSave=true,storageError=false;
  try {const saved=localStorage.getItem(storageKey);if(saved)state=M.validate(JSON.parse(saved));}catch(error){canSave=false;storageError=true;$('save-status').textContent='저장된 작성본을 읽지 못했습니다. 백업을 사용하세요.';}
  function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000);}
  function ask(message){return new Promise(resolve=>{const dialog=$('confirm-dialog');$('confirm-message').textContent=message;dialog.returnValue='cancel';dialog.addEventListener('close',()=>resolve(dialog.returnValue==='confirm'),{once:true});dialog.showModal();});}
  function save(){if(!canSave)return;try{localStorage.setItem(storageKey,JSON.stringify(state));$('save-status').textContent='이 브라우저에 저장됨';}catch(error){$('save-status').textContent='자동 저장 불가 · 작성본을 백업하세요';if(!storageError){notify('브라우저 저장 공간을 사용할 수 없습니다. 작성본 백업으로 보관하세요.');storageError=true;}}}
  function changed(){clearTimeout(saveTimer);if(canSave)$('save-status').textContent='저장 중…';saveTimer=setTimeout(save,250);renderList();renderPreview();}
  function element(tag,value,className){const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(className)node.className=className;return node;}
  function renderList(){const list=$('requirement-list');list.replaceChildren();$('count').textContent=state.requirements.length;$('overview-nav').classList.toggle('active',selected===null);if(!state.requirements.length)list.append(element('p','아직 비어 있어요. 필요한 기능을 하나씩 추가해보세요.','empty-list'));for(const r of state.requirements){const b=element('button',undefined,'requirement-item'+(selected===r.id?' active':''));b.type='button';b.setAttribute('aria-current',selected===r.id?'true':'false');b.append(element('small',`${r.id} · ${r.progress}`),element('span',r.title||'제목 없는 요구사항'));b.addEventListener('click',()=>select(r.id));list.append(b);}}
  function fill(form,data){for(const field of form.elements)if(field.name)field.value=data[field.name]||'';}
  function select(id){selected=id;const r=state.requirements.find(r=>r.id===id);$('overview-panel').hidden=!!r;$('requirement-panel').hidden=!r;$('editor-kicker').textContent=r?'02 / REQUIREMENT CARD':'01 / PROJECT BRIEF';$('editor-title').textContent=r?'하나의 요구를 명확하게.':'어떤 프로젝트인가요?';$('editor-description').textContent=r?'동작과 완료 기준을 적으면 개발의 기준이 됩니다.':'만들려는 것과 해결할 문제부터 적어보세요.';if(r){$('current-id').textContent=r.id;fill($('requirement-form'),r);}else fill($('project-form'),state.project);renderList();}
  function add(){if(state.requirements.length>=1000){notify('요구사항은 작성본당 최대 1,000개까지 추가할 수 있습니다.');return;}select(M.add(state).id);changed();$('requirement-form').elements.title.focus();}
  function localDate(){return M.localDate();}
  function renderPreview(){
    const p=state.project,doc=$('document-preview'),date=localDate();
    $('generation-date').textContent=date;
    doc.replaceChildren();
    doc.append(element('h1',`${p.name.trim()||'프로젝트 이름 미정'} — 요구사항 명세서`),element('h2','1장) 프로젝트 개요'),element('p',`프로젝트 이름: ${p.name.trim()||'미정'}`),element('p',`생성 날짜: ${date}`),element('p',`${p.version||'버전 미정'} · ${p.author||'작성자 미정'}`,'metadata'));
    for(const [key,title] of [['purpose','목적과 해결할 문제'],['users','사용자'],['scope','포함 범위'],['excluded','제외 범위'],['constraints','환경·제약 조건'],['questions','함께 결정할 질문']])doc.append(element('h3',title),element('p',p[key].trim()||'미정'));
    doc.append(element('h2','2장) 요구 명세서'));
    const table=element('table'),head=element('thead'),row=element('tr'),body=element('tbody');
    for(const title of ['ID','요구사항','대분류','소분류','개발 상태']){const cell=element('th',title);cell.scope='col';row.append(cell);}head.append(row);table.append(head,body);
    for(const r of M.ordered(state)){const tr=element('tr');for(const value of [r.id,r.title,r.category,r.subcategory,r.progress])tr.append(element('td',value.trim()||'미정'));body.append(tr);}
    const wrapper=element('div',undefined,'table-scroll');wrapper.append(table);doc.append(wrapper);
    if(!state.requirements.length)doc.append(element('p','아직 등록된 요구사항이 없습니다.'));
    doc.append(element('h2','3장) 요구 명세서 상세'));
    for(const r of M.ordered(state)){
      doc.append(element('h3',`${r.id} — ${r.title.trim()||'제목 미정'}`),element('p',`대분류: ${r.category||'미정'} · 소분류: ${r.subcategory||'미정'} · 개발 상태: ${r.progress}`),element('p',`요구 유형: ${M.types[r.type]} · ${r.priority} · 결정 상태: ${r.status}`,'metadata'),element('p',`판단 담당: ${r.owner||'미정'} · 목표 단계: ${r.phase||'미정'} · 관련 자료: ${r.reference||'미정'}`));
      for(const [key,title] of M.details)doc.append(element('h3',title),element('p',r[key].trim()||'미정'));
      doc.append(element('h3','인수 기준'));const ul=element('ul');const criteria=r.acceptance.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);(criteria.length?criteria:['미정']).forEach(c=>ul.append(element('li',c)));doc.append(ul);
    }
    $('markdown-preview').textContent=M.markdown(state,date);
    const missing=state.requirements.filter(r=>!r.title.trim()||!r.acceptance.trim()).length;
    $('review-summary').textContent=`전체 ${state.requirements.length}개 · 개발 완료 ${state.requirements.filter(r=>r.progress==='개발 완료').length}개 · 미진행 ${state.requirements.filter(r=>r.progress==='미진행').length}개`+(missing?` · 보완할 카드 ${missing}개`:'');
  }
  function download(content,filename,type){const blob=new Blob(['\uFEFF',content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
  $('project-form').addEventListener('input',e=>{if(M.projectKeys.includes(e.target.name)){state.project[e.target.name]=e.target.value;changed();}});
  $('requirement-form').addEventListener('input',e=>{const r=state.requirements.find(r=>r.id===selected);if(r&&M.requirementKeys.includes(e.target.name)){r[e.target.name]=e.target.value;changed();}});
  for(const form of [$('project-form'),$('requirement-form')])form.addEventListener('submit',e=>e.preventDefault());
  $('overview-nav').addEventListener('click',()=>select(null));$('add').addEventListener('click',add);$('first-requirement').addEventListener('click',add);
  $('delete').addEventListener('click',async()=>{const r=state.requirements.find(r=>r.id===selected);if(!r||!await ask(`${r.id} “${r.title||'제목 없는 요구사항'}”을 삭제할까요?`))return;state.requirements=state.requirements.filter(item=>item.id!==r.id);select(null);changed();notify('요구사항을 삭제했습니다.');});
  $('export').addEventListener('click',()=>{if(!state.project.name.trim()){select(null);$('project-form').elements.name.focus();notify('프로젝트 이름을 먼저 입력해주세요.');return;}if(!state.requirements.length){notify('요구사항을 하나 이상 추가해주세요.');return;}save();download(M.markdown(state,localDate()),'요구사항-포멧.md','text/markdown;charset=utf-8');notify('요구사항-포멧.md 다운로드를 요청했습니다.');});
  $('backup').addEventListener('click',()=>{download(JSON.stringify(state,null,2),'요구사항-작성본.json','application/json;charset=utf-8');notify('작성본 백업 다운로드를 요청했습니다.');});
  $('restore').addEventListener('click',()=>$('restore-file').click());
  $('restore-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>10*1024*1024)throw new Error('10MB 이하의 작성본을 선택해주세요.');const imported=M.validate(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));if(!await ask('불러온 작성본으로 현재 내용을 바꿀까요? 필요한 경우 먼저 현재 작성본을 백업하세요.'))return;clearTimeout(saveTimer);state=imported;canSave=true;select(null);changed();notify('작성본을 불러왔습니다.');}catch(error){notify(`불러오기 실패: ${error.message}`);}finally{e.target.value='';}});
  function previewMode(source){$('markdown-preview').hidden=!source;$('document-preview').hidden=source;$('source-view').setAttribute('aria-pressed',String(source));$('read-view').setAttribute('aria-pressed',String(!source));}
  $('read-view').addEventListener('click',()=>previewMode(false));$('source-view').addEventListener('click',()=>previewMode(true));$('preview-toggle').addEventListener('click',()=>$('preview-panel').scrollIntoView({behavior:'smooth'}));
  window.addEventListener('focus',renderPreview);document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPreview();});window.addEventListener('pagehide',save);select(null);renderPreview();if(storageError)notify('기존 저장 내용을 읽지 못해 자동 저장을 멈췄습니다. 작성본 JSON을 불러오거나 현재 내용을 백업하세요.');
})();

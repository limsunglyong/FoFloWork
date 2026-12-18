(function (root) {
  'use strict';
  const projectKeys = ['name','author','version','purpose','users','scope','excluded','constraints','questions'];
  const requirementKeys = ['title','type','priority','status','owner','reason','scenario','inputs','behavior','rules','exceptions','acceptance','phase','reference','questions','category','subcategory','progress'];
  const types = {FR:'기능',BR:'업무 규칙',DATA:'데이터·이관',SEC:'권한·보안',NFR:'성능·사용성',OPS:'운영'};
  const priorities = ['미정','필수 (Must)','권장 (Should)','선택 (Could)','후속 (Later)'];
  const statuses = ['초안','검토 중','확정','보류','제외'];
  const progressStatuses = ['미진행','진행 중','개발 완료','보류'];
  function localDate() { const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function ordered(state) { return [...state.requirements].sort((a,b)=>Number(a.id.slice(4))-Number(b.id.slice(4))); }
  function empty() { return {format:'requirements-studio',schemaVersion:2,nextId:1,project:Object.fromEntries(projectKeys.map(k=>[k,k==='version'?'0.1 초안':''])),requirements:[]}; }
  function add(state) { const item=Object.fromEntries(requirementKeys.map(k=>[k,'']));Object.assign(item,{id:`REQ-${String(state.nextId++).padStart(3,'0')}`,type:'FR',priority:'미정',status:'초안',progress:'미진행'});state.requirements.push(item);return item; }
  function validate(input) {
    if(!input || input.format!=='requirements-studio'||![1,2].includes(input.schemaVersion)||!input.project||!Array.isArray(input.requirements)||input.requirements.length>1000) throw new Error('지원하는 작성본 JSON 형식이 아닙니다.');
    const clean=empty(); const ids=new Set(); let highest=0;
    function fields(source,keys) {const out={};for(const k of keys){if(typeof source?.[k]!=='string'||source[k].length>100000)throw new Error('작성본의 항목 형식이나 길이를 확인하세요.');out[k]=source[k];}return out;}
    clean.project=fields(input.project,projectKeys);
    clean.requirements=input.requirements.map(r=>{if(!/^REQ-\d{3,9}$/.test(r?.id)||ids.has(r.id))throw new Error('요구사항 ID가 잘못되었거나 중복되었습니다.');ids.add(r.id);highest=Math.max(highest,Number(r.id.slice(4)));const migrated=input.schemaVersion===1?{...r,category:'',subcategory:'',progress:'미진행'}:r;const item=fields(migrated,requirementKeys);if(!Object.hasOwn(types,item.type)||!priorities.includes(item.priority)||!statuses.includes(item.status)||!progressStatuses.includes(item.progress))throw new Error('분류 또는 상태 값이 잘못되었습니다.');return {...item,id:r.id};});
    clean.nextId=Math.max(highest+1,Number.isSafeInteger(input.nextId)&&input.nextId>0&&input.nextId<999999999?input.nextId:1);return clean;
  }
  function escape(value) {return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/([\\`*_[\]{}()#+.!|~\-])/g,'\\$1');}
  function text(value) {return value.trim()?escape(value.trim()):'미정';}
  function line(value) {return text(value).replace(/\r?\n/g,' ');}
  const details=[['reason','필요한 이유'],['scenario','사용자와 사용 상황'],['inputs','입력 정보'],['behavior','기대 동작과 결과'],['rules','업무 규칙·접근 권한'],['exceptions','예외·실패 처리'],['questions','미결정 사항']];
  function markdown(state,date=localDate()) {
    const p=state.project; const lines=[`# ${p.name.trim()?line(p.name):'프로젝트 이름 미정'} — 요구사항 명세서`,'','## 1장) 프로젝트 개요','',`- 프로젝트 이름: ${line(p.name)}`,`- 생성 날짜: ${date}`,`- 문서 버전: ${line(p.version)}`,`- 작성자: ${line(p.author)}`,'- 작성 도구: VibeSync v0.1.3','- 빈 항목은 미정이며, 개발 상태는 사용자가 지정한 값입니다.','',''];
    for(const [key,title] of [['purpose','목적과 해결할 문제'],['users','사용자'],['scope','포함 범위'],['excluded','제외 범위'],['constraints','환경·제약 조건'],['questions','함께 결정할 질문']])lines.push(`### ${title}`,'',text(p[key]),'');
    lines.push('## 2장) 요구 명세서','','| ID | 요구사항 | 대분류 | 소분류 | 개발 상태 |','|---|---|---|---|---|');
    for(const r of ordered(state))lines.push(`| ${r.id} | ${line(r.title)} | ${line(r.category)} | ${line(r.subcategory)} | ${line(r.progress)} |`);
    if(!state.requirements.length)lines.push('| — | 아직 등록된 요구사항이 없습니다 | — | — | — |');
    lines.push('','## 3장) 요구 명세서 상세','');
    for(const r of ordered(state)){lines.push(`### ${r.id} — ${line(r.title)}`,'',`- 대분류: ${line(r.category)}`,`- 소분류: ${line(r.subcategory)}`,`- 개발 상태: ${line(r.progress)}`,`- 요구 유형: ${types[r.type]}`,`- 우선순위: ${line(r.priority)}`,`- 결정 상태: ${line(r.status)}`,`- 판단 담당자: ${line(r.owner)}`,`- 목표 단계: ${line(r.phase)}`,`- 관련 자료·요구 ID: ${line(r.reference)}`,'');for(const [key,title] of details)lines.push(`#### ${title}`,'',text(r[key]),'');lines.push('#### 인수 기준','');const criteria=r.acceptance.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(criteria.length)criteria.forEach((c,i)=>lines.push(`- [ ] AT-${r.id}-${String(i+1).padStart(2,'0')}: ${text(c)}`));else lines.push('- [ ] 인수 기준 미정');lines.push('');}
    return lines.join('\n');
  }
  const api={localDate,ordered,progressStatuses,empty,add,validate,markdown,types,details,projectKeys,requirementKeys};root.RequirementsModel=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);

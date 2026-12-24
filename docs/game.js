{
const $=i=>document.getElementById(i),RED=32.9;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('rainlines').innerHTML=Array.from({length:46},(_,i)=>{const x=90+(i*97)%410,y=30+(i*61)%330;return `<line x1="${x}" y1="${y}" x2="${x-5}" y2="${y+24}" style="animation-delay:-${(i*.13)%.7}s"/>`}).join('');
const frame=()=>{const n=innerWidth<820;const g=document.querySelector('#intro>svg');const a=g.clientWidth/g.clientHeight||1,W=Math.max(660,550*a),H=W/a;g.setAttribute('viewBox',n?`${642-W/2} ${580-H} ${W} ${H}`:'0 0 1200 580');g.setAttribute('preserveAspectRatio',n?'xMidYMax slice':'xMidYMax meet');$('phw').setAttribute('transform',n?'translate(-165 14)':'')};frame();new ResizeObserver(frame).observe(document.querySelector('#intro>svg'));

/* ---------- 소리: 파일 없이 전부 합성 ---------- */
let A=null,on=true,out,amb,noiseB,hum,rainG,step=0,nextStep=0,nextHeart=0;
const nz=()=>{const s=A.createBufferSource();s.buffer=noiseB;s.loop=true;return s};
const flt=(t,f,q=1)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
const env=(v,at,a,d)=>{const g=A.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+a);g.gain.exponentialRampToValueAtTime(.0001,at+a+d);return g};
function tone(type,f,v,d,at=0,f2,cut){if(!A)return;const t=A.currentTime+at,o=A.createOscillator(),g=env(v,t,.006,d);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);let n=o;if(cut){n=flt('lowpass',cut);o.connect(n)}n.connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function hiss(v,d,type,f,at=0,a=.004){if(!A)return;const t=A.currentTime+at,s=nz(),g=env(v,t,a,d);s.connect(flt(type,f)).connect(g).connect(out);s.start(t,Math.random()*1.5);s.stop(t+a+d+.05)}
function boot(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const cp=A.createDynamicsCompressor();out=A.createGain();out.gain.value=.9;out.connect(cp).connect(A.destination);amb=A.createGain();amb.connect(out);
 vin=A.createGain();van=A.createAnalyser();van.fftSize=256;vin.connect(van).connect(out);dec(LANG);
 noiseB=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 rainG=A.createGain();rainG.gain.value=.02;let r=nz();r.connect(flt('bandpass',1500,.4)).connect(rainG).connect(amb);r.start();
 const l=A.createGain();l.gain.value=.022;r=nz();r.connect(flt('lowpass',240)).connect(l).connect(amb);r.start();
 hum=A.createGain();hum.gain.value=.018;for(const f of[58,87.4,116.6]){const o=A.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(hum);o.start()}hum.connect(amb);A.resume()}
const fx={
 buzz(){for(const a of[0,.32]){tone('square',148,.24,.24,a,140,620)}},
 pop(){tone('sine',620,.24,.09,0,930);tone('sine',930,.2,.12,.08,1240)},
 key(){hiss(.2,.025,'highpass',2600);tone('square',190,.02,.02)},
 enter(){hiss(.32,.05,'bandpass',1300);tone('sine',120,.1,.05)},
 good(){tone('sine',660,.09,.1);tone('sine',990,.08,.16,.08)},
 bad(){tone('sawtooth',170,.09,.2,0,120,700)},
 alarm(){for(let i=0;i<4;i++){tone('square',880,.15,.16,i*.42,0,2200);tone('square',622,.15,.16,i*.42+.2,0,2200)}},
 thunder(){hiss(.55,2.6,'lowpass',170,0,.03);hiss(.2,.5,'lowpass',700)},
 down(){tone('sawtooth',240,.17,1.6,0,28,900);hiss(.12,1.2,'lowpass',500)},
 up(){tone('sawtooth',40,.1,1.3,0,170,600)},
 win(){[392,494,587,784,988].forEach((f,i)=>{tone('triangle',f,.14,.75,i*.1);tone('sine',f/2,.08,.8,i*.1)})},
 lose(){[330,294,247,165].forEach((f,i)=>tone('triangle',f,.15,.7,i*.24))},
 ring(){for(const b of[0,.72])for(let i=0;i<9;i++)tone('triangle',i%2?1175:1480,.22,.07,b+i*.052)},
 pick(){hiss(.3,.03,'bandpass',1800);tone('square',300,.05,.03)},
 purr(){for(let i=0;i<14;i++)tone('triangle',58,.16,.05,i*.05,48,300)},
 meow(){if(!A)return;const t=A.currentTime,o=A.createOscillator(),f=flt('bandpass',900,3),g=env(.3,t,.08,.5);o.type='sawtooth';o.frequency.setValueAtTime(420,t);o.frequency.linearRampToValueAtTime(690,t+.18);o.frequency.linearRampToValueAtTime(380,t+.55);f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1900,t+.2);f.frequency.linearRampToValueAtTime(800,t+.55);o.connect(f).connect(g).connect(out);o.start(t);o.stop(t+.65)}
};
const play=(n,...a)=>{if(A&&on)fx[n](...a)};
/* ---------- 목소리: voice.mp3 한 파일에서 문장별로 잘라 재생. 겹치지 않게 차례로 말한다 ---------- */
let VO=null,vbuf=null,vbad=0,vin,van,vq=[],vnow=null,bed=null;const VB={},RAW={};
function dec(l){if(!A||!RAW[l]||VB[l])return;A.decodeAudioData(RAW[l].slice(0)).then(b=>{VB[l]=b;if(l==LANG){vbuf=b;pump()}}).catch(()=>{vbad=1;pump()})}
function loadVoice(){const l=LANG;VO=VOX[l];vbuf=VB[l]||null;if(RAW[l])return dec(l);fetch(l=='ko'?'voice.mp3':'voice-en.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{RAW[l]=b;dec(l)}).catch(()=>{vbad=1;pump()})}
function chain(phone,g){const v=A.createGain();v.gain.value=g;if(phone){const a=flt('highpass',340,.8),b=flt('lowpass',3400,.9),c=flt('peaking',1700,1);c.gain.value=6;v.connect(a).connect(b).connect(c).connect(vin)}else v.connect(vin);return v}
function speak(id,who,o={}){if(!A||!id)return;vq.push({id,who,wait:.1,max:9,phone:1,at:A.currentTime,...o});pump()}
function pump(){if(!A||vnow||!vbuf&&!vbad)return;let q;while((q=vq.shift())&&A.currentTime-q.at>q.max);if(!q)return;
 vnow=q;const done=()=>{if(vnow!==q)return;vnow=null;if(bed){try{bed.stop()}catch(e){}bed=null}amb.gain.setTargetAtTime(1,A.currentTime,.4);if(!vq.length){$('ph').classList.remove('on');$('who').textContent=tr('메시지')}pump()};
 if(vbad){if(!('speechSynthesis'in window)||!on)return done();const u=new SpeechSynthesisUtterance(tr(q.text||''));u.lang=LANG=='ko'?'ko-KR':'en-US';u.onend=u.onerror=done;speechSynthesis.speak(u);return}
 const[a,d]=VO[q.id],t=A.currentTime+q.wait,b=A.createBufferSource();b.buffer=vbuf;b.connect(chain(q.phone,q.phone?2.3:1.35));b.start(t,a,d);b.onended=done;q.src=b;amb.gain.setTargetAtTime(.35,t,.1);
 if(q.phone&&q.id[0]=='c'){bed=A.createBufferSource();bed.buffer=vbuf;bed.loop=true;bed.loopStart=VO.bed[0]+.1;bed.loopEnd=VO.bed[0]+14.9;bed.connect(chain(1,.55));bed.start(t,VO.bed[0]+Math.random()*10)}
 if(q.phone){$('ph').classList.add('on');$('who').textContent=tr(q.who)+tr(q.call?' 통화 중':' 말하는 중')}}
function hush(){vq=[];const q=vnow;vnow=null;if(q&&q.src)try{q.src.stop()}catch(e){}if(bed){try{bed.stop()}catch(e){}bed=null}$('ph').classList.remove('on');$('who').textContent=tr('메시지');if(vbad&&'speechSynthesis'in window)speechSynthesis.cancel()}
const mutter=id=>speak(id,'',{phone:0,max:2.5,wait:.15});
const vd=new Uint8Array(128);function bars(){if(!van)return;van.getByteFrequencyData(vd);[...$('bars').children].forEach((e,i)=>e.style.transform=`scaleY(${Math.max(.12,Math.min(1,(vd[4+i*5]-110)/140))})`)}
/* 심장박동과 저음 리듬은 상황에 따라 겹쳐진다 */
function music(){if(!A||!on||!S||S.over)return;const n=A.currentTime,ten=S.fixed?0:E.tension(health());
 if(nextHeart<n)nextHeart=n+.05;while(nextHeart<n+.12&&ten>.1){const a=Math.max(0,nextHeart-n);const k=vnow?.5:1;tone('sine',72,(.1+.3*ten)*k,.13,a,42);tone('triangle',150,(.05+.1*ten)*k,.06,a,70);tone('sine',60,(.07+.2*ten)*k,.15,a+.17,38);tone('triangle',125,(.03+.07*ten)*k,.06,a+.17,60);nextHeart+=1.12-.52*ten}
 if(nextStep<n)nextStep=n+.05;while(nextStep<n+.12&&ten==1){const s=[55,0,55,55,0,65.4,55,0,55,0,55,51.9,0,51.9,49,0][step++%16],a=Math.max(0,nextStep-n);const k=vnow?.35:1;if(s)tone('sawtooth',s*2,.15*k,.13,a,0,520);if(step%4==0)hiss(.07*k,.04,'highpass',6000,a);nextStep+=.145}}

/* ---------- 언어: 한국어가 원문이고, 영어는 DIC에서 찾는다. 바뀌는 값이 든 문장은 PAT에서 처리한다 ---------- */
const NAMES={ko:'새벽 3시 장애 당직',en:'On Call at 3 A.M.'};
const Q=new URLSearchParams(location.search);
let LANG=(()=>{const h=Q.get('lang')||location.hash.slice(1);if(NAMES[h])return h;try{const l=localStorage.getItem('night3.lang');if(NAMES[l])return l}catch(e){}return /^ko/i.test(navigator.language||'')?'ko':'en'})();
const PAT=[[/^cluster health를 확인했다\. 결과는 (\w+)$/,'Checked cluster health: $1'],[/^(.*)\(n3가 빠짐\)$/,'$1(n3 left)'],[/^(.*)\(쓰는 중\)$/,'$1(active)'],[/^n2 디스크 (\d+)%$/,'n2 disk at $1%'],
 [/^orders 읽기가 실패하는데도 화면이 GREEN이었던 시간: (.+)초$/,'The screen said GREEN while orders reads were failing for $1 seconds.'],[/^저장이 막혔는데도 화면이 GREEN이었던 시간: (.+)초$/,'The screen said GREEN while writes were blocked for $1 seconds.'],[/^검색이 실패하는데도 화면이 GREEN이었던 시간: (.+)초$/,'The screen said GREEN while searches were failing for $1 seconds.'],
 [/^# (.+)\. 관제 화면에 접속했다\. 무엇부터 볼까\?$/,(m,a)=>`# ${tr(a).replace(/\.$/,'')}. You're in the monitoring console. Where do you start?`],[/^쓰다듬어서 내려보내기 \((\d)\/3\)$/,'Pet it until it leaves ($1/3)'],[/^결말 (\d+) \/ (\d+)$/,'Endings $1 / $2'],[/^(.+)의 전화$/,(m,a)=>`Call from: ${tr(a)}`]];
function tr(s){if(LANG=='ko'||!s)return s;if(DIC[s]!=null)return DIC[s];if(s.includes('\n'))return s.split('\n').map(tr).join('\n');for(const[a,b]of PAT)if(a.test(s))return s.replace(a,b);return s}
const sec=x=>LANG=='ko'?x+'초':x+'s',NOTES=()=>`https://munsik.github.io/engineering-notes/${LANG=='ko'?'':'en/'}operations/`;
const TN=[],TA=[];{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(/[가-힣]/.test(n.data)&&!/SCRIPT|STYLE/.test(n.parentNode.tagName))TN.push([n,n.data]);document.querySelectorAll('[aria-label]').forEach(e=>TA.push([e,e.getAttribute('aria-label')]))}
function setLang(l){LANG=l;document.documentElement.lang=l;document.title=NAMES[l];for(const[n,s]of TN)n.data=s.replace(s.trim(),tr(s.trim()));for(const[e,s]of TA)e.setAttribute('aria-label',tr(s));
 $('snd').textContent=tr(on?'소리 켜짐':'소리 꺼짐');$('lang').textContent=l=='ko'?'English':'한국어';$('lang').lang=l=='ko'?'en':'ko';$('src0').href=$('hm').href=NOTES().replace('operations/','');$('rb').href=NOTES()+'10-incident-runbook/';loadVoice();cases()}
$('lang').onclick=()=>{const l=LANG=='ko'?'en':'ko';try{localStorage.setItem('night3.lang',l)}catch(e){}Q.set('lang',l);history.replaceState(null,'','?'+Q);setLang(l)};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(NAMES[h]&&h!=LANG&&!$('intro').hidden)setLang(h)});
/* ---------- 상태 ---------- */
let S=null,E=null,run=false,last=0,raf=0,parts=[],lastH='',si=0;
const T={cs:'상담 당직',tl:'팀장',hq:'본부장',net:'네트워크 당직',app:'시스템 알림',dev:'개발팀 신입',sec:'보안 담당'};
const fresh=()=>({t:0,fail:0,trust:3,ev:{},fixed:0,downTo:0,busy:null,arm:'',log:[],done:{},hist:[],over:'',endAt:0,q:[],restart:0,called:0,cat:0,catAt:18+Math.random()*26,pet:0,shaky:0,relapse:0});
const down=()=>S.t<S.downTo,health=()=>down()?'DOWN':E.health(),broken=()=>E.broken();
const hhmm=t=>{const s=E.clock+Math.floor(t);return [s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':')};
const note=x=>S.log.push([S.t,x]),trust=d=>{S.trust=Math.max(0,Math.min(5,S.trust+d))};
function say(html,c=''){const s=document.createElement('span');s.className=c;s.textContent=tr(html)+'\n';$('con').append(s);$('con').scrollTop=1e6}
function msg(who,text,rep,call){const m=document.createElement('div');m.className='m'+(who?'':' me');if(who){const b=document.createElement('b');b.textContent=tr(who);m.append(b)}m.append(tr(text));$('ms').append(m);
 if(rep){document.querySelectorAll('.rp').forEach(e=>e.remove());const r=document.createElement('div');r.className='rp';rep.forEach(([t,f])=>{const b=document.createElement('button');b.textContent=tr(t);b.onclick=()=>{if(S.over||S.endAt)return;r.remove();msg('',t);play('enter');f()};r.append(b)});$('ms').append(r)}else{const o=document.querySelector('.rp');if(o)$('ms').append(o)}
 $('ms').scrollTop=1e6;const id=VM[text];if(!who){if(id)speak(id,'',{phone:0,text})}else if(call==='up'){play('pick');speak(id,who,{call:1,wait:.35,text})}else if(call){play('ring');speak(id,who,{call:1,wait:1.6,text})}else{play('buzz');setTimeout(()=>play('pop'),420);speak(id,who,{wait:.75,text})}}
const later=(d,f)=>S.q.push([S.t+d,f]);
const learn=(k,x,m)=>{if(!S.ev[k]){S.ev[k]=1;note(x);play('good');if(m)mutter(m)}};
function finish(k,w){S.kind=k;S.endAt=S.t+w}
function win(m){S.fixed=S.t;hush();play('win');speak(m,'',{phone:0,wait:.5});finish('fix',3.4)}
function jolt(){if(calm)return;const g=$('mon');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake')}

/* ---------- 그림 도구 ---------- */
const cv=$('cv'),X=cv.getContext('2d');let W=0,H=0;
const fit=()=>{const r=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*r;cv.height=H*r;X.setTransform(r,0,0,r,0,0)};
const roc=new ResizeObserver(fit);roc.observe(cv);
const line=(a,b,c,dash)=>{X.strokeStyle=c;X.lineWidth=2;X.setLineDash(dash||[]);X.beginPath();X.moveTo(...a);X.lineTo(...b);X.stroke();X.setLineDash([])};
const txt=(t,x,y,c='#f7eee6',al='center')=>{X.fillStyle=c;X.font='600 13px IBM Plex Sans KR,sans-serif';X.textAlign=al;X.fillText(tr(t),x,y)};
const dot=(x,y,r,c)=>{X.fillStyle=c;X.beginPath();X.arc(x,y,r,0,7);X.fill()};
const appBox=(x,y,l)=>{X.fillStyle='#f6e9d8';X.fillRect(x-22,y-17,44,30);X.fillStyle='#2b1a24';X.fillRect(x-18,y-13,36,22);txt(l,Math.max(x,38),y+32)};
const server=(x,y,l,on)=>{X.fillStyle='#0d080f';X.fillRect(x-29,y-21,58,42);X.fillStyle=on?'#6d5274':'#3a2a3f';X.fillRect(x-25,y-17,50,14);X.fillRect(x-25,y+2,50,14);const k=on&&Math.sin(S.t*9)>-.4?'#3ecf7c':'#3a2a3f';dot(x+18,y-10,3,k);dot(x+18,y+9,3,k);txt(l,x-4,y+36)};
/* 세로 통: 디스크 사용률, heap 사용률 */
const tank=(x,y,w,h,v,l,known,lim)=>{X.fillStyle='#0d080f';X.fillRect(x-w/2-4,y-4,w+8,h+8);X.fillStyle='#3a2a3f';X.fillRect(x-w/2,y,w,h);
 if(known){const k=h*Math.min(100,v)/100,c=v>=lim?'#ff3d2e':v>=lim-10?'#ffc93c':'#3ecf7c';X.fillStyle=c;X.beginPath();X.moveTo(x-w/2,y+h);for(let i=0;i<=8;i++)X.lineTo(x-w/2+w*i/8,y+h-k+Math.sin(S.t*4+i)*1.6);X.lineTo(x+w/2,y+h);X.fill();X.fillStyle='#120b16';X.font='600 14px IBM Plex Mono,monospace';X.textAlign='center';X.fillText(Math.round(v)+'%',x,y+h-8);line([x-w/2-7,y+h*(1-lim/100)],[x+w/2+7,y+h*(1-lim/100)],'#f7eee6',[4,3])}else txt('?',x,y+h/2+5,'#bda9b8');txt(l,x,y+h+20)};

/* ---------- 공통 행동 ---------- */
const CK={id:'health',n:'클러스터 상태 보기',c:'GET _cluster/health',d:1.1};
const green3='"status": "green"\n"number_of_nodes": 3\n"unassigned_shards": 0';

/* ================= 사건 1: 화면은 GREEN ================= */
function restart1(){if(S.called||down()||S.endAt)return;if(!S.removed)S.by='re';S.removed=1;say('n1 stopping…\nn2 stopping…\nn3 stopping…','b');play('down');jolt();S.downTo=S.t+17;S.restart+=2;trust(-1);note('모든 노드를 한꺼번에 재시작했다. 잘되던 상품 검색까지 멈췄다');
 later(3,()=>msg(T.cs,'어? 이제 상품 검색도 안 돼요!! 아까는 됐는데요?!'));later(17.1,()=>{play('up');play('alarm');say('n1, n2 복귀. n3는 돌아오지 않음','b')})}
const EP1={id:'a',no:'사건 1',when:'새벽 3시 7분',name:'화면은 GREEN인데',blurb:'주문 조회가 안 된다는 전화가 쏟아진다.',clock:3*3600+420,cnt:'실패한 주문 조회',limit:150,evN:5,
 init(){Object.assign(S,{removed:0,by:'',empty:0})},
 health:()=>S.empty?'YELLOW':S.fixed?'GREEN':S.removed?'RED':'GREEN',sub:h=>h=='RED'?'노드 2대':h=='YELLOW'?'orders 0건':'노드 3대',
 broken:()=>!S.fixed,ok:()=>!!S.fixed&&!down(),ok2:()=>!down(),rate:()=>S.empty?0:down()?26:7,
 tension:h=>h=='RED'||h=='DOWN'?1:Math.min(.7,S.t/46),
 step(){if(S.fixAt&&S.t>=S.fixAt&&!S.fixed){S.removed=0;say('n3 joined. cluster health: GREEN','o');win('m7')}
  if(!S.removed&&!S.fixed&&!S.empty&&!S.by&&S.t>=RED){S.removed=1;S.by='chk'}},
 DO:[{...CK,f(){const h=health();say(h=='RED'?'"status": "red"\n"number_of_nodes": 2\n"unassigned_shards": 2':h=='YELLOW'?'"status": "yellow"':green3,h=='RED'?'b':'o');if(h=='GREEN'&&broken()){say('# 문제없다고 나온다. 그런데 전화는 계속 온다.','n');if(!S.done.health)mutter('m0')}if(!S.done.health)note(`cluster health를 확인했다. 결과는 ${h}`)}},
 {id:'read',n:'문서 직접 읽어 보기',c:'GET orders/_doc/1',d:1.7,f(){const r=S.removed;say(E.ok()?'orders     200':r?'orders     503':'orders     timeout (0.8초 안에 응답 없음)',E.ok()?'o':'b');say('products   200','o');if(broken()){say(r?'# orders를 가진 노드가 빠져 있다.':'# 화면은 GREEN인데 orders만 읽히지 않는다.','n');learn('read','orders와 products를 직접 읽어 비교했다','m1')}}},
 {id:'shard',n:'데이터 위치 확인',c:'GET _cluster/state/routing_table',d:1.8,f(){const r=S.removed;say(`orders    primary   ${r?'UNASSIGNED  (n3가 빠짐)':'STARTED   n3'}`,r?'b':'');say(`products  primary   STARTED   n1\nproducts  replica   ${r?'UNASSIGNED':'STARTED   n3'}`);say('# orders는 replica가 없다. n3에만 한 벌 있다.','n');if(broken())learn('shard','orders가 n3에만 있다는 걸 확인했다','m2')}},
 {id:'log',n:'master 로그 보기',c:'tail elasticsearch.log (n1)',d:1.9,f(){if(!S.removed)return mutter('m6'),say('최근 1분간 새 로그 없음\n# master도 아직 모르는 것 같다.','n');if(S.by=='re')say('n3가 클러스터에 합류하지 않음','b');else say('node-left[{n3}… reason: followers check retry count exceeded\n  [timeouts=3, failures=0]]','b');say('# n3가 연속으로 응답하지 않아 빠졌다. n3는 죽은 걸까?','n');learn('log','master 로그에서 n3가 빠진 사유를 확인했다','m3')}},
 {id:'server',n:'n3 서버 접속',c:'ssh n3 (관리망)',d:3,off:1,f(){say(S.done.one?'elasticsearch.service: active (running) since 방금':'elasticsearch.service: active (running) since 41일 전','o');say('ping n1: 100% packet loss\nping n2: 100% packet loss','b');say('# 프로세스는 멀쩡하다. 서비스망이 끊겼다.','n');learn('server','n3 프로세스는 살아 있고 네트워크만 끊긴 걸 확인했다','m4')}},
 {id:'net',n:'네트워크 당직 호출',c:'n3 포트 확인 요청',d:1.4,off:1,once:1,f(){if(!S.ev.server){msg(T.net,'증상만으로는 저희도 어디를 봐야 할지 모르겠어요. 서버에서 확인하신 내용 있으세요?');note('근거 없이 네트워크 당직을 불렀다');return}
   note('확인한 근거를 들고 네트워크 당직을 불렀다');msg(T.net,'n3에서 통신이 전부 끊겼다고요. 스위치 포트 바로 볼게요.');S.called=1;later(6,()=>{msg(T.net,'포트가 내려가 있었네요. 지금 올렸습니다.');S.fixAt=S.t+3.3;note('n3 네트워크가 다시 연결됐다')})}},
 {id:'one',n:'n3만 재시작',c:'systemctl restart (n3)',d:7,bad:1,f(){say('elasticsearch.service: active (running) since 방금\nWARN master not discovered yet','b');say('# 재시작했는데 그대로다. 프로세스 문제가 아니었다.','n');mutter('m5');S.restart++;note('n3를 재시작했지만 달라지지 않았다')}},
 {id:'all',n:'전체 노드 재시작',c:'systemctl restart (n1 n2 n3)',d:.6,bad:1,f:restart1},
 {id:'empty',n:'orders 강제로 살리기',c:'allocate_empty_primary',d:1.4,bad:1,show:()=>S.removed&&!down()&&broken(),f(){say('"accept_data_loss": true\n"acknowledged": true','b');S.empty=1;S.removed=0;note('빈 primary를 할당해 orders 데이터를 버렸다');finish('empty',3)}}],
 STORY:[
 [.05,()=>msg(T.cs,'여보세요, 당직이시죠? 새벽에 죄송해요. 주문 조회가 안 된다는 전화가 계속 들어와요!',null,'up')],
 [6.2,()=>{if(broken())msg(T.app,'주문 조회 API 응답 없음')}],
 [8.6,()=>{if(broken())msg(T.cs,'이거 장애인가요? 고객님들께 뭐라고 말씀드려요?',[
   ['화면은 GREEN이에요. 저희 쪽은 정상입니다.',()=>{trust(-1);note('상담팀에 정상이라고 답했다');later(5,()=>msg(T.cs,'고객이 오류 화면을 찍어서 보내셨는데요…? 이게 정상이에요?'))}],
   ['확인 중이에요. 안 되는 게 정확히 뭔가요?',()=>{trust(1);later(2.4,()=>{msg(T.cs,'주문 조회만요! 상품 검색은 잘 된대요.');learn('scope','상담팀에게 주문 조회만 안 된다는 걸 들었다')})}]])}],
 [21,()=>{if(broken()&&!S.restart&&!S.called)msg(T.tl,'모니터링은 GREEN이던데? 일단 싹 재시작하면 되는 거 아니야?',[
   ['네, 전부 재시작하겠습니다.',()=>{note('팀장 말대로 하기로 했다');restart1()}],
   ['잘되는 것까지 멈춥니다. 1분만 주세요.',()=>{trust(1);note('팀장의 재시작 요청을 막았다');later(2,()=>msg(T.tl,'…오케이. 1분이다.'))}]])}],
 [42,()=>{if(broken()&&S.removed)msg(T.hq,'왜 빨간불이 이제야 들어온 건가?',[
   ...(S.ev.read?[['화면은 늦게 바뀝니다. 읽기는 처음부터 실패하고 있었습니다.',()=>{trust(1);note('본부장에게 근거를 들어 설명했다');later(2,()=>msg(T.hq,'좋아. 원인까지 부탁하네.'))}]]:[]),
   ['저도 방금 알았습니다.',()=>{trust(-1);later(2,()=>msg(T.hq,'……'))}]],1)}],
 [68,()=>{if(broken()&&!S.called)msg(T.tl,'n3 서버는 직접 들어가 봤어? 죽은 거 맞아?')}],
 [100,()=>{if(broken())msg(T.cs,'대기 고객이 너무 많아요. 언제쯤 될까요? ㅠㅠ')}],
 [128,()=>{if(broken())msg(T.hq,'회의실 잡았네. 들어오게.',null,1)}]],
 scene(dt){const app=[W*.13,H*.5],N=[[W*.5,H*.24],[W*.5,H*.76],[W*.84,H*.5]],cut=broken(),gone=S.removed||S.empty;
  line(app,N[0],'#5d4664');line(app,N[1],'#5d4664');line(N[0],N[1],'#5d4664');const k=S.ev.server&&cut||gone;for(const n of[0,1])line(N[n],N[2],k?'#ff3d2e':'#5d4664',k?[5,7]:0);
  if(!down()&&Math.random()<dt*9)parts.push({k:Math.random()<.45?'o':'p',s:0,v:Math.random()<.5?0:1,u:0});
  for(const p of parts){const a=p.s?N[p.v]:app,b=p.s?N[2]:N[p.v],see=S.ev.read||p.k=='p'||!p.s;p.u+=dt*1.5;const stop=p.k=='o'&&p.s&&cut?.62:1;
   if(p.u>=stop){if(p.k=='o'&&!p.s){p.s=1;p.u=0}else if(stop<1){p.u=stop;p.age=(p.age||0)+dt;if(p.age>2.2)p.x=1}else p.x=1}
   if(!see)continue;const j=p.age?Math.sin(p.age*40+p.v)*1.5:0;dot(a[0]+(b[0]-a[0])*p.u+j,a[1]+(b[1]-a[1])*p.u+(p.age?((p.v*7+p.age*3)%9)-4:0),p.age?5:3.6,p.k=='p'?'#7fe5a8':p.age?'#ff3d2e':'#ffc93c')}
  parts=parts.filter(p=>!p.x&&!down());appBox(...app,'주문 서비스');server(...N[0],'n1',!down());server(...N[1],'n2',!down());server(...N[2],'n3',!gone&&!down());
  if(S.ev.read){txt('orders',8,16,'#ffc93c','left');txt('products',58,16,'#7fe5a8','left')}},
 pick:()=>S.kind!='fix'?S.kind:S.fixed<RED&&!S.restart?'early':S.restart?'restart':Object.keys(S.ev).length>=4?'clean':'ok',
 ENDS:{clean:['원인을 들고 퇴근','단서를 모으고, 재시작을 참고, 정확한 곳에 전화했습니다. 아침 회의가 두렵지 않습니다.','e_clean'],
  early:['화면이 눈치채기 전에','RED가 되기도 전에 고쳤습니다. 모니터는 끝까지 GREEN이었고, 장애가 있었다는 건 당신과 상담팀만 압니다.','e_early'],
  ok:['일단 살렸다','복구는 빨랐습니다. 다만 단서가 적어 아침 회의에서 질문을 좀 받겠습니다.','e_ok'],
  restart:['고치긴 했다, 돌고 돌아서','재시작으로는 끊긴 네트워크가 이어지지 않습니다. 시간을 쓴 뒤에야 진짜 원인에 닿았습니다.','e_restart'],
  empty:['빨간불은 꺼졌고, 주문도 사라졌다','빈 primary를 할당하면 데이터가 없는 orders가 새로 생깁니다. n3가 돌아와도 원래 데이터는 다시 쓰이지 않습니다. n3는 멀쩡히 살아 있었습니다.','e_empty'],
  late:['다음 당직이 출근했다','인수인계를 받은 동료가 n3에 접속하자마자 원인을 찾았습니다.','e_late']},
 lanes:['orders 읽기','products 읽기'],gap:s=>`orders 읽기가 실패하는데도 화면이 GREEN이었던 시간: ${s}초`,
 why:'master는 1초 간격으로 다른 노드의 응답을 확인합니다. 응답은 10초까지 기다리고, 연속 3번 실패해야 노드를 뺍니다. 네트워크가 조용히 끊기면 그동안 cluster health는 GREEN으로 남습니다. 그래서 health와 함께 <b>실제 읽기가 되는지</b>를 봐야 합니다.',
 FX:[['orders에 replica 추가',1,'좋습니다. 실측에서 replica가 있던 index는 노드가 끊긴 동안에도 모두 정상 응답했습니다.'],['실제 읽기 성공률에 알림 걸기',1,'좋습니다. health가 바뀌기를 기다리지 않고 바로 알 수 있습니다.'],['노드 응답 대기 시간 늘리기',0,'반대입니다. 응답 없는 노드를 더 오래 붙잡아, GREEN으로 보이는 시간이 길어집니다.']],
 src:'33초는 실측을 바탕으로 했습니다. Elasticsearch 9.6.0 노드 3대에서 데이터 노드 하나의 네트워크를 끊었을 때, RED로 바뀌기까지 32.50초와 32.86초가 걸렸습니다(2026-12-18, 2회). 실패 건수와 복구 과정은 각색했습니다.',
 link:['07-unstable-cluster','불안정한 클러스터 원인 찾기']};

/* ================= 사건 2: 저장이 안 된다 ================= */
const wm2=()=>{if(S.wm||S.endAt)return;S.wm=1;S.shaky=1;say('flood_stage: 95% → 98%\n"acknowledged": true','b');note('watermark를 98%로 올렸다');later(2,()=>{if(S.block&&S.D<98){S.block=0;play('up');say('# 막힘이 풀렸다. 하지만 디스크는 그대로다.','n')}})};
const EP2={id:'b',no:'사건 2',when:'금요일 17시 52분',name:'퇴근 8분 전',blurb:'대시보드에 새 로그가 들어오지 않는다.',clock:17*3600+52*60,cnt:'밀린 로그',limit:150,evN:5,
 init(){Object.assign(S,{D:96.6,block:1,off:0,wm:0,rep:0,clr:0,dn:1})},
 health:()=>S.kind=='rm'?'RED':'GREEN',sub:h=>h=='RED'?'shard 손상':'노드 3대',
 broken:()=>!S.fixed,ok:()=>!S.block&&!down(),ok2:()=>!down(),rate:()=>S.block?42:0,
 tension:()=>S.block?Math.min(1,.35+S.t/90):.25,
 step(dt){if(S.endAt)return;const top=S.wm?98:95;
  if(!S.block){S.D+=dt*(S.off?.03:.75);if(S.D>=top){S.D=Math.min(S.D,100);if(S.wm&&S.D>=98&&!S.off){S.burst=1}S.block=1;S.relapse++;if(S.del){S.del=0;S.dn++}play('alarm');jolt();say('!! index has read-only-allow-delete block','b');note('쓰기가 다시 막혔다');if(!S.wm)msg(T.tl,'또 막혔는데? 방금 풀린 거 아니었어?')}}
  if(S.burst&&!S.off){S.D=Math.min(100,S.D+dt*.5);if(S.D>=100){note('디스크가 100%까지 찼다');play('down');finish('full',2.5);return}}
  if(S.block&&S.D<90){S.clr+=dt;if(S.clr>3.6){S.block=0;S.clr=0;S.burst=0;play('up');say('디스크 사용률이 90% 아래로 내려갔다. 쓰기 막힘이 자동으로 풀렸다.','o')}}else S.clr=0;
  if(!S.block&&S.off&&S.D<90)win('mb5')},
 DO:[{...CK,f(){say(green3,'o');say('# GREEN이다. shard는 전부 제자리에 있다.','n');if(!S.done.health)note('cluster health를 확인했다. 결과는 GREEN')}},
 {id:'write',n:'문서 직접 저장해 보기',c:'POST app-debug/_doc',d:1.6,f(){if(!S.block)return say('201 Created','o');say('429 cluster_block_exception\nindex has read-only-allow-delete block','b');say('GET 요청은 200. 읽기는 된다.','o');learn('write','직접 저장해 보고 read-only-allow-delete 오류를 확인했다','mb1')}},
 {id:'alloc',n:'노드별 디스크 보기',c:'GET _cat/allocation?v',d:1.6,f(){say(`disk.percent  node\n${Math.round(S.D)}            n2`,S.D>=90?'b':'o');say('71            n1\n68            n3');say(S.D>=90?'# n2에 shard가 있는 index는 전부 쓰기가 막힌다.':'# 여유가 생겼다.','n');learn('alloc','n2 디스크가 가득 찬 걸 확인했다','mb2')}},
 {id:'idx',n:'index 크기 보기',c:'GET _cat/indices?s=store.size:desc',d:1.8,f(){say(`audit-2026          1.9tb\n${S.del?'':`app-debug-00000${S.dn}    1.6tb\n`}payments-2026.12    210gb\napp-debug-00000${S.dn+1}     40gb  (쓰는 중)`);say('# 디버그 로그가 1.6tb? 평소엔 이 정도가 아닌데.','n');learn('idx','app-debug가 비정상적으로 커진 걸 확인했다','mb3')}},
 {id:'flow',n:'수집량 변화 보기',c:'최근 24시간, index별',d:2,f(){say('app-debug   ▁▁▁▁▁▁▂▇███   오늘 14시 배포 이후','b');say('audit       ▃▃▃▃▃▃▃▃▃▃▃\npayments    ▂▂▃▂▂▃▂▂▃▂▂');learn('flow','오늘 14시 배포 뒤 app-debug가 폭증한 걸 확인했다','mb4')}},
 {id:'dev',n:'개발팀에 연락',c:'app-debug 로그 문의',d:1.4,off:1,once:1,f(){if(!S.ev.flow){msg(T.dev,'저희 쪽 문제는 아닌 것 같은데요?');note('근거 없이 개발팀에 연락했다');return}S.called=1;note('수집량 그래프를 들고 개발팀에 연락했다');msg(T.dev,'헉! 아까 배포할 때 디버그 로그를 켜 놨어요! 지금 끌게요!');later(6,()=>{S.off=1;S.okdel=1;msg(T.dev,'껐어요. 쌓인 디버그 로그는 지우셔도 돼요. 죄송해요!');note('디버그 로그 수집이 멈췄다')})}},
 {id:'del',n:'디버그 로그 삭제',c:'DELETE app-debug (지난 index)',d:2,show:()=>!S.del,f(){S.del=1;S.D-=14;play('good');say('"acknowledged": true\nn2 디스크 '+Math.round(S.D)+'%','o');if(S.okdel)note('개발팀 확인을 받고 디버그 로그를 지웠다');else{trust(-1);note('주인에게 묻지 않고 디버그 로그를 지웠다');say('# 디버그 로그는 아직 계속 들어오고 있다.','n')}}},
 {id:'rep',n:'replica 임시로 줄이기',c:'app-debug: number_of_replicas 0',d:1.8,show:()=>!S.rep,f(){S.rep=1;S.shaky=1;S.D-=8;say('"acknowledged": true\nn2 디스크 '+Math.round(S.D)+'%','o');say('# 임시 조치다. 끝나면 되돌려야 한다.','n');note('app-debug의 replica를 0으로 줄였다')}},
 {id:'wm',n:'watermark 올리기',c:'flood_stage 98%',d:1.2,bad:1,show:()=>!S.wm,f:wm2},
 {id:'aud',n:'제일 큰 index 삭제',c:'DELETE audit-2026',d:1.6,bad:1,f(){S.D-=17;say('"acknowledged": true','o');note('감사를 앞둔 audit index를 지웠다');play('down');finish('audit',2.6)}},
 {id:'rm',n:'파일 직접 지우기',c:'rm -rf /data/indices/…',d:1.6,bad:1,f(){say('CorruptIndexException\nshard failed: n2','b');note('data 디렉터리의 파일을 직접 지웠다');S.kind='rm';play('alarm');jolt();finish('rm',3)}}],
 STORY:[
 [.05,()=>msg(T.tl,'퇴근하려는데 미안. 대시보드에 새 로그가 안 들어와. 한 번만 봐 줘.',null,'up')],
 [6,()=>{if(broken())msg(T.app,'로그 수집 지연. 대기열 증가 중.')}],
 [10,()=>{if(broken()&&!S.wm)msg(T.tl,'화면은 GREEN인데? 그냥 watermark 올리면 안 돼?',[['네, 98%로 올리겠습니다.',wm2],['왜 찼는지부터 보겠습니다.',()=>{trust(1);note('임시방편 대신 원인부터 보기로 했다');later(2,()=>msg(T.tl,'그래, 이유는 알아야지.'))}]])}],
 [24,()=>{if(broken())msg(T.sec,'audit index는 절대 지우시면 안 됩니다. 다음 주가 감사예요.',[['audit는 건드리지 않겠습니다.',()=>{trust(1);learn('scope','보안 담당에게 audit는 지우면 안 된다는 걸 들었다')}],['용량이 제일 큰 게 그건데요…',()=>{trust(-1);learn('scope','보안 담당에게 audit는 지우면 안 된다는 걸 들었다');later(2,()=>msg(T.sec,'그래도 안 됩니다.'))}]])}],
 [46,()=>{if(broken())msg(T.hq,'대시보드 숫자가 십 분째 그대로야. 장사가 안 되는 건가?',[...(S.ev.write?[['주문은 정상입니다. 로그 저장만 막혔습니다.',()=>{trust(1);note('본부장을 안심시켰다');later(2,()=>msg(T.hq,'다행이군. 심장이 멈추는 줄 알았네.'))}]]:[]),['저도 지금 놀라고 있습니다.',()=>{trust(-1);later(2,()=>msg(T.hq,'놀라지만 말고 고치게.'))}]],1)}],
 [92,()=>{if(broken())msg(T.tl,'나 먼저 퇴근해도 되지?')}]],
 scene(dt){const y=26,h=H-62,w=Math.min(74,W*.17),xs=[W*.4,W*.62,W*.84],app=[W*.12,H*.46],kn=S.ev.alloc,V=[71,S.D,68];
  if(Math.random()<dt*(S.off?5:13))parts.push({v:Math.random()<.6?1:Math.random()<.5?0:2,u:0,d:!S.off&&Math.random()<.7});
  for(const p of parts){const wall=S.block&&S.ev.write?.8:1,b=[xs[p.v],y-6];if(p.r){p.u-=dt*.9;p.dy=(p.dy||0)+dt*60;if(p.u<.35)p.x=1}else{p.u+=dt*1.1;if(p.u>=wall){if(wall<1)p.r=1;else p.x=1}}
   const x=app[0]+(b[0]-app[0])*p.u,yy=app[1]+(b[1]-app[1])*p.u-Math.sin(p.u*3.1)*16+(p.dy||0);dot(x,yy,p.r?4.6:3.6,p.r?'#ff3d2e':p.d&&S.ev.flow?'#ffc93c':'#7fe5a8')}
  parts=parts.filter(p=>!p.x);appBox(...app,'수집기');xs.forEach((x,i)=>tank(x,y,w,h,V[i],'n'+(i+1),kn,S.wm?98:95));
  if(S.ev.flow)txt('노란 점: app-debug',8,16,'#ffc93c','left')},
 pick:()=>S.kind!='fix'?S.kind:S.relapse?'relapse':S.shaky?'ok':'clean',
 ENDS:{clean:['정시 퇴근','들어오는 원인을 먼저 끄고, 확인을 받은 뒤 지웠습니다. 막힘은 저절로 풀렸고 되돌릴 설정도 없습니다.','e2_clean'],
  ok:['일단 풀었다','저장은 다시 됩니다. 다만 임시로 바꾼 설정이 남았습니다. 되돌리지 않으면 다음 장애의 원인이 됩니다.','e2_ok'],
  relapse:['막히고, 풀고, 또 막히고','공간만 비우면 잠깐 풀렸다가 다시 찹니다. 들어오는 쪽을 멈춘 뒤에야 끝났습니다.','e2_relapse'],
  full:['100%','watermark는 디스크가 완전히 차기 전에 쓰기를 막는 안전장치입니다. 원인을 둔 채 한도만 올리면 막아 줄 것이 없어집니다.','e2_full'],
  audit:['감사 자료가 사라졌다','공간은 확실히 생겼습니다. 다음 주 감사에 낼 자료도 함께 없어졌습니다.','e2_audit'],
  rm:['파일은 지웠고, shard도 깨졌다','data 디렉터리의 파일은 Elasticsearch가 관리합니다. 정리는 반드시 API로 해야 합니다.','e2_rm'],
  late:['야근 확정','여섯 시가 지났습니다. 팀장이 배달 앱을 켰습니다.','e2_late']},
 lanes:['로그 저장','읽기'],gap:s=>`저장이 막혔는데도 화면이 GREEN이었던 시간: ${s}초`,
 why:'노드의 디스크가 flood-stage(기본 95%)에 닿으면, 그 노드에 shard가 있는 index는 모두 쓰기가 막힙니다. shard는 제자리에 있으니 cluster health는 GREEN입니다. 사용률이 high watermark(기본 90%) 아래로 내려가면 막힘은 자동으로 풀립니다. 그래서 <b>디스크 사용률과 실제 저장 성공 여부</b>를 따로 봐야 합니다.',
 FX:[['기간과 크기로 자동 삭제 걸기',1,'좋습니다. ILM이나 data stream lifecycle로 오래된 로그가 알아서 정리되게 합니다.'],['디스크 증가 추세에 알림 걸기',1,'좋습니다. 막히기 전에, 평소와 다르게 늘기 시작할 때 알 수 있습니다.'],['디스크 watermark 기능 끄기',0,'위험합니다. 막아 주는 장치가 사라져 디스크가 끝까지 찰 수 있습니다.']],
 src:'디스크 막힘은 실측을 바탕으로 했습니다. Elasticsearch 9.6.0 노드 3대 lab에서 사용률 96.55%와 96.57%에 쓰기가 429로 막혔고, 파일을 지운 뒤 9.93초와 9.92초 만에 저절로 풀렸습니다. 게임에서는 이 시간을 줄였고, index 크기와 상황은 각색했습니다.',
 link:['04-disk-full','디스크 부족 진단과 복구']};

/* ================= 사건 3: 범인은 가까이에 ================= */
function restart3(){if(down()||S.endAt)return;say('rolling 없이 전체 재시작…','b');play('down');jolt();S.downTo=S.t+15;S.restart++;S.shaky=1;trust(-1);S.q1=0;S.H=40;note('모든 노드를 재시작했다. 검색이 전부 멈췄다');later(15.1,()=>{play('up');say('n1, n2, n3 복귀','o')})}
const EP3={id:'c',no:'사건 3',when:'월요일 9시 1분',name:'범인은 가까이에',blurb:'검색이 됐다 안 됐다 한다. 본부장 보고는 10시.',clock:9*3600+60,cnt:'실패한 검색',limit:140,evN:5,
 init(){Object.assign(S,{H:93,q1:1,dash:1,next:0,lim:0,exp:0})},
 health:()=>S.kind=='oom'?'YELLOW':'GREEN',sub:h=>h=='YELLOW'?'노드 2대':h=='DOWN'?'재시작 중':'노드 3대',
 broken:()=>!S.fixed,ok:()=>!down()&&(S.H<93||S.lim)&&S.kind!='oom',ok2:()=>!down(),rate:()=>down()?24:S.H>=93&&!S.lim?11:0,
 tension:()=>down()?1:Math.min(1,.25+Math.max(0,S.H-60)/45),
 step(dt){if(S.endAt||down())return;
  if(S.q1)S.H+=dt*(S.lim?1.9:1.6);else S.H-=dt*7;S.H=Math.max(52,S.H);
  if(!S.lim&&S.H>96)S.H=91.5;
  if(S.lim&&S.H>=100){S.H=100;note('n1이 메모리 부족으로 내려갔다');play('down');jolt();say('java.lang.OutOfMemoryError: Java heap space\nn1 left the cluster','b');finish('oom',3);return}
  if(!S.q1&&S.dash){S.next+=dt;if(S.next>7){S.next=0;S.q1=1;S.relapse++;say('!! 같은 검색이 다시 실행됐다','b');play('bad');note('취소한 검색이 다시 실행됐다');later(5,()=>{if(broken())msg(T.cs,'또 안 돼요! 방금은 됐었는데!')})}}
  if(!S.dash&&S.q1){S.next+=dt;if(S.next>14){S.q1=0;say('# 오래 돌던 검색이 끝났다.','n')}}
  if(!S.dash&&!S.q1&&S.H<72)win('mc5')},
 DO:[{...CK,f(){say(green3,'o');say('# GREEN이다. 느린지, 막히는지는 여기에 안 나온다.','n');if(!S.done.health)note('cluster health를 확인했다. 결과는 GREEN')}},
 {id:'err',n:'오류 응답 열어 보기',c:'429 응답 본문',d:1.5,f(){say('429 circuit_breaking_exception\n[parent] Data too large','b');say('# heap이 넘치기 전에 요청을 끊어 낸 것이다.','n');learn('err','429가 circuit breaker 때문이라는 걸 확인했다','mc1')}},
 {id:'heap',n:'노드별 메모리 보기',c:'GET _cat/nodes?h=name,heap.percent',d:1.6,f(){say(`n1   ${Math.round(S.H)}`,S.H>85?'b':'o');say(`n2   ${Math.round(S.H*.82)}\nn3   ${Math.round(S.H*.79)}`);learn('heap','n1 heap이 한계에 가까운 걸 확인했다','mc2')}},
 {id:'task',n:'실행 중인 검색 보기',c:'GET _tasks?group_by=parents',d:2,f(){if(!S.q1)return say('오래 걸리는 검색 없음','o');say(`running_time  ${Math.round(20+S.t%40)}s   cancellable: true\nrange: now-365d  aggs: terms > date_histogram > …`,'b');say('그 밖의 검색 214건   모두 0.1s 미만');say('# 검색 하나가 1년 치를 한 번에 집계하고 있다.','n');learn('task','1년 치를 집계하는 무거운 검색 하나를 찾았다','mc3')}},
 {id:'who',n:'누가 보냈는지 찾기',c:'X-Opaque-Id 확인',d:2,show:()=>S.ev.task,f(){say('X-Opaque-Id: kibana / dashboard "연간 매출 한눈에"\n만든 사람: 본부장','b');say('자동 새로고침: 5초','b');learn('who','무거운 검색이 본부장 dashboard에서 나온 걸 확인했다','mc4')}},
 {id:'cancel',n:'그 검색 취소하기',c:'POST _tasks/…/_cancel',d:1.4,show:()=>S.ev.task,f(){if(!S.q1)return say('취소할 검색 없음','n');S.q1=0;S.next=0;play('good');say('"cancelled": true\n목록에서 사라진 것을 확인했다.','o');note('무거운 검색을 취소했다')}},
 {id:'ask',n:'새로고침 꺼 달라고 하기',c:'dashboard 주인에게 연락',d:1.4,off:1,once:1,f(){if(!S.ev.who){msg(T.tl,'지금 누구한테 말하는 거야?');note('누구인지 모른 채 단체방에 외쳤다');return}S.called=1;note('본부장에게 자동 새로고침을 꺼 달라고 했다');later(3.5,()=>{S.dash=0;S.next=0;msg(T.hq,'내가 범인이었군. 이제 껐어.',null,1)})}},
 {id:'exp',n:'무거운 query 전부 막기',c:'allow_expensive_queries: false',d:1.3,bad:1,show:()=>!S.exp,f(){S.exp=1;S.shaky=1;trust(-1);say('"acknowledged": true','o');say('# 1년 치 집계는 그대로 돈다. 이 설정은 집계를 막지 않는다.','n');note('무거운 query를 막았지만 원인은 그대로였다');later(4,()=>msg(T.cs,'이제 검색창에 별표를 넣으면 오류가 나요!'))}},
 {id:'lim',n:'차단 한도 올리기',c:'indices.breaker.total.limit 100%',d:1.3,bad:1,show:()=>!S.lim,f(){S.lim=1;S.shaky=1;say('"acknowledged": true','o');say('# 429가 사라졌다. heap은 계속 오른다.','n');note('circuit breaker 한도를 올렸다')}},
 {id:'all',n:'전체 노드 재시작',c:'systemctl restart (n1 n2 n3)',d:.6,bad:1,f:restart3}],
 STORY:[
 [.05,()=>msg(T.cs,'검색이 됐다 안 됐다 해요. 새로고침하면 되고, 또 안 되고요!',null,'up')],
 [6.4,()=>{if(broken())msg(T.app,'검색 API 오류 429 증가')}],
 [10,()=>{if(broken()&&!S.restart)msg(T.tl,'재시작하면 깨끗해지지 않을까?',[['한 번 돌려 보겠습니다.',()=>{note('팀장 말대로 하기로 했다');restart3()}],['뭐가 잡아먹는지부터 보겠습니다.',()=>{trust(1);note('재시작 대신 원인부터 보기로 했다');later(2,()=>msg(T.tl,'알았어. 대신 빨리. 본부장님 보고가 열 시야.'))}]])}],
 [25,()=>{if(broken()&&S.dash&&!S.called)msg(T.hq,'내 연간 대시보드가 안 뜨는데? 그래서 계속 새로고침하고 있네.',[['잠시 후에 다시 열어 주세요.',()=>note('본부장에게 기다려 달라고 했다')],['혹시 자동 새로고침을 켜 두셨나요?',()=>{trust(1);later(2,()=>{msg(T.hq,'오 초마다 하게 해 뒀지. 편하더군.');learn('scope','본부장이 5초마다 자동 새로고침하는 걸 들었다')})}]],1)}],
 [80,()=>{if(broken())msg(T.tl,'보고 오 분 전이야. 어떻게 돼 가?')}],
 [112,()=>{if(broken())msg(T.cs,'대기 고객이 너무 많아요. 언제쯤 될까요? ㅠㅠ')}]],
 scene(dt){const y=26,h=H-62,w=Math.min(74,W*.17),xs=[W*.42,W*.64,W*.86],app=[W*.12,H*.46],kn=S.ev.heap,V=[S.H,S.H*.82,S.H*.79].map(v=>S.kind=='oom'?v:v),bad=!E.ok();
  if(!down()&&Math.random()<dt*11)parts.push({v:Math.floor(Math.random()*3),u:0});
  for(const p of parts){const wall=bad&&S.ev.err?.78:1;if(p.r){p.u-=dt;p.dy=(p.dy||0)+dt*70;if(p.u<.3)p.x=1}else{p.u+=dt*1.5;if(p.u>=wall){if(wall<1)p.r=1;else p.x=1}}const b=[xs[p.v],y-6];dot(app[0]+(b[0]-app[0])*p.u,app[1]+(b[1]-app[1])*p.u-Math.sin(p.u*3.1)*14+(p.dy||0),p.r?4.4:3.4,p.r?'#ff3d2e':'#7fe5a8')}
  parts=parts.filter(p=>!p.x&&!down());appBox(...app,'검색 요청');xs.forEach((x,i)=>tank(x,y,w,h,down()?0:V[i],'n'+(i+1),kn,95));
  if(S.ev.task&&S.q1&&!down()){const bx=xs[0]-w*.62,by=y+h*.34,q=16+Math.sin(S.t*5)*1.6;dot(bx,by,q+3,'#0d080f');dot(bx,by,q,'#ffc93c');txt('1년',bx,by+5,'#120b16')}
  if(kn)txt('heap 사용률',8,16,'#bda9b8','left')},
 pick:()=>S.kind!='fix'?S.kind:S.shaky||S.restart?'ok':S.fixed<27?'early':'clean',
 ENDS:{clean:['범인은 가까이에','검색을 찾고, 취소하고, 다시 실행되는 원인까지 껐습니다. 보고는 무사히 끝났고, 범인의 이름은 아무도 모릅니다.','e3_clean'],
  early:['커피가 식기 전에','27초 안에 끝냈습니다. 본부장은 dashboard가 왜 느렸는지도, 왜 다시 빨라졌는지도 모릅니다.','e3_early'],
  ok:['돌아가긴 한다','검색은 돌아왔습니다. 다만 중간에 멈추게 했거나, 되돌려야 할 설정이 남았습니다.','e3_ok'],
  oom:['한도를 올렸더니 노드가 내려갔다','circuit breaker는 메모리가 넘치기 전에 요청을 끊어 노드를 지킵니다. 한도를 올리면 429 대신 노드가 죽습니다.','e3_oom'],
  late:['보고는 종이로','열 시가 됐습니다. 본부장은 dashboard 대신 프린터 앞에 섰습니다.','e3_late']},
 lanes:['검색 요청','노드 응답'],gap:s=>`검색이 실패하는데도 화면이 GREEN이었던 시간: ${s}초`,
 why:'무거운 검색 하나가 heap을 채우면 circuit breaker가 다른 요청까지 429로 끊습니다. 노드를 지키려는 동작이라 cluster health는 GREEN입니다. 취소는 지금 도는 검색만 멈춥니다. <b>누가, 왜 다시 보내는지</b>까지 찾아야 끝납니다.',
 FX:[['dashboard 기본 기간 줄이기',1,'좋습니다. 1년 치 dashboard는 열 때마다 1년 치를 집계합니다. 기본 기간만 짧아도 부하가 크게 줄어듭니다.'],['검색 기본 timeout 걸기',1,'좋습니다. search.default_search_timeout은 기본값이 없습니다. 걸어 두면 너무 오래 도는 검색이 취소됩니다.'],['circuit breaker 한도 올리기',0,'반대입니다. 429는 줄어도 메모리가 넘쳐 노드가 내려갈 수 있습니다.']],
 src:'진단 순서, 오류 이름, 설정의 동작은 글에 정리한 내용을 따랐습니다. heap 수치, 걸리는 시간, 등장인물은 각색했습니다.',
 link:['06-expensive-queries','무거운 query 찾기와 비용 제한']};
const EPS=[EP1,EP2,EP3];

/* ---------- 행동 버튼 ---------- */
function draw(){$('act').innerHTML=E.DO.filter(d=>!d.show||d.show()).map(d=>`<button data-i="${d.id}" class="${d.bad?'bad':''} ${S.arm==d.id?'arm':''}" ${S.busy||S.called&&(d.once||d.bad&&E.id=='a')?'disabled':''}>${S.arm==d.id?tr('정말 할까요? 한 번 더'):tr(d.n)}<small>${tr(d.c)}</small>${S.busy&&S.busy.d.id==d.id?'<i></i>':''}</button>`).join('')}
$('act').onclick=e=>{const b=e.target.closest('button');if(!b||S.busy||S.over||S.endAt||S.cat==1)return;const d=E.DO.find(x=>x.id==b.dataset.i);
 if(d.bad&&S.arm!=d.id){S.arm=d.id;play('bad');draw();return}S.arm='';play('enter');S.busy={d,t:S.t,n:0};say('> '+tr(d.c),'c');draw()};
function finishBusy(){const d=S.busy.d;S.busy=null;if(S.endAt)return draw();if(down()&&!d.off)say('연결할 수 없음. 노드가 시작되는 중','b');else d.f();S.done[d.id]=1;draw()}

/* ---------- 고양이: 한 판에 한 번 키보드에 올라온다 ---------- */
function catUp(){S.cat=1;S.catT=S.t;S.pet=0;$('kit').hidden=false;$('petn').textContent=tr('쓰다듬어서 내려보내기 (0/3)');play('meow');mutter('k0');say('> ㅁㄴㅇㄹㅎㅎㅎㅎㅎㅎㅎ;;;;;;','c')}
function catOff(ok){S.cat=2;$('kit').hidden=true;if(ok){play('good');note('키보드에 올라온 고양이를 잘 달래서 내려보냈다')}else{note('고양이가 본부장에게 메시지를 보냈다');msg('','ㅁㄴㅇㄹㅎㅎㅎ;;;');later(1.6,()=>msg(T.hq,'이게 무슨 뜻인가?'));trust(-1)}}
$('petn').onclick=()=>{if(S.cat!=1)return;S.pet++;play(S.pet<3?'purr':'meow');$('petn').textContent=tr(`쓰다듬어서 내려보내기 (${S.pet}/3)`);if(S.pet>=3)catOff(1)};

/* ---------- 화면과 시간 ---------- */
function paint(){const h=health(),C={GREEN:'#3ecf7c',RED:'#ff3d2e',YELLOW:'#ffc93c',DOWN:'#8a7a88'}[h];
 if(h!=lastH){document.documentElement.style.setProperty('--glow',C);$('lamp').style.setProperty('--lamp2',C+'55');$('hw').textContent=h=='DOWN'?tr('응답 없음'):h;$('hs').textContent=tr(h=='DOWN'?'재시작 중':E.sub(h));
  $('sl').toggleAttribute('hidden',h!='GREEN');$('aw').toggleAttribute('hidden',h=='GREEN');
  if(h=='RED'&&lastH=='GREEN'&&E.id=='a'){play('alarm');play('thunder');jolt();say('!! cluster health: GREEN → RED','b');setTimeout(()=>play('meow'),700);vq=vq.filter(q=>q.id!='t1');speak('x1',T.tl,{wait:.9,call:1})}lastH=h;draw()}
 $('clk').textContent=hhmm(S.t);$('fail').textContent=Math.floor(S.fail).toLocaleString();$('tr').textContent=S.trust+' / 5'}
let shown='';
function tick(now){raf=requestAnimationFrame(tick);if(!run)return;const dt=Math.min(.1,(now-last)/1000);last=now;S.t+=dt;
 E.step(dt);if(broken())S.fail+=dt*E.rate();
 while(si<E.STORY.length&&S.t>=E.STORY[si][0]){if(!S.endAt)E.STORY[si][1]();si++}
 const due=S.q.filter(q=>q[0]<=S.t);S.q=S.q.filter(q=>q[0]>S.t);due.forEach(q=>{if(!S.endAt)q[1]()});
 if(!S.cat&&S.t>S.catAt&&!S.endAt&&!S.busy&&broken())catUp();if(S.cat==1&&(S.t-S.catT>7||S.endAt))catOff(S.endAt);
 if(S.busy){const p=(S.t-S.busy.t)/S.busy.d.d,i=document.querySelector('#act i');if(i)i.style.width=p*100+'%';if(S.busy.n<Math.min(9,p*14)){S.busy.n++;play('key')}if(p>=1)finishBusy()}
 const vis=E.DO.map(d=>!d.show||d.show()?1:0).join('');if(vis!=shown){shown=vis;draw()}
 S.hist.push([S.t,health(),E.ok()&&!['empty','audit','rm','full','oom'].includes(S.kind),E.ok2()]);
 if(S.t>E.limit&&!S.endAt&&!(S.called&&E.id=='a')){note('해결하지 못한 채 시간이 다 됐다');finish('late',.5)}
 paint();if(W){X.clearRect(0,0,W,H);E.scene(dt)}music();bars();if(S.endAt&&S.t>=S.endAt)result()}
function start(ep){boot();hush();E=ep;S=fresh();E.init();si=0;parts=[];lastH='';shown='';$('con').textContent='';$('ms').textContent='';$('kit').hidden=true;$('cl').textContent=tr(E.cnt);$('intro').hidden=$('end').hidden=true;$('game').hidden=false;scrollTo(0,0);say(`# ${E.when}. 관제 화면에 접속했다. 무엇부터 볼까?`,'n');fit();draw();paint();run=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function pause(p){if(!S||S.over)return;run=!p;$('pz').hidden=!p;if(A)p?A.suspend():A.resume();if(!p)last=performance.now();else $('res').focus()}
$('again').onclick=()=>start(E);$('pau').onclick=()=>pause(true);$('res').onclick=()=>pause(false);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)pause(true)});
$('snd').onclick=()=>{on=!on;if(A)out.gain.setTargetAtTime(on?.9:0,A.currentTime,.05);$('snd').textContent=tr(on?'소리 켜짐':'소리 꺼짐');$('snd').setAttribute('aria-pressed',on)};

/* ---------- 기록: 사건별 최고 기록과 결말 도감 ---------- */
let R={ends:{},best:{}};try{R=Object.assign(R,JSON.parse(localStorage.getItem('night3.rec')||'{}'));const o=+localStorage.getItem('night3.best');if(o&&!R.best.a)R.best.a=o}catch(e){}
const found=ep=>Object.keys(ep.ENDS).filter(k=>(R.ends[ep.id]||[]).includes(k)),total=EPS.reduce((a,e)=>a+Object.keys(e.ENDS).length,0);
function cases(){const n=EPS.reduce((a,e)=>a+found(e).length,0);$('cases').innerHTML=EPS.map((e,i)=>`<button data-i="${i}" class="${Q.get('case')==i+1?'sel':''}"><small>${tr(e.no)} · ${tr(e.when)}</small><b>${tr(e.name)}</b><span>${tr(e.blurb)}</span><small>${tr(`결말 ${found(e).length} / ${Object.keys(e.ENDS).length}`)}${R.best[e.id]?` · ${tr('최고')} ${sec(R.best[e.id].toFixed(1))}`:''}</small></button>`).join('');
 $('rank').textContent=n?`${tr('직급')}: ${tr(n>=total?'전설의 당직':n>=12?'당직 에이스':n>=6?'믿고 맡기는 당직':n>=3?'당직 2년 차':'수습 당직')} (${tr(`결말 ${n} / ${total}`)})`:tr('소리를 켜고 해 보세요. 사람들이 실제로 말을 겁니다. 한 판에 2분 안팎입니다.')}
$('cases').onclick=e=>{const b=e.target.closest('button');if(b)start(EPS[b.dataset.i])};setLang(LANG);
$('menu').onclick=()=>{hush();$('end').hidden=true;$('intro').hidden=false;cases();scrollTo(0,0)};$('nxt').onclick=()=>start(EPS[(EPS.indexOf(E)+1)%EPS.length]);

/* ---------- 결과 ---------- */
let share='';
function result(){run=false;S.over=1;cancelAnimationFrame(raf);const k=E.pick(),D=E.ENDS[k],ev=Object.keys(S.ev).length,at=S.fixed||S.t,fixd=S.kind=='fix',el=EN[D[2]];
 const isNew=!(R.ends[E.id]||[]).includes(k);R.ends[E.id]=[...new Set([...(R.ends[E.id]||[]),k])];if(fixd&&(!R.best[E.id]||at<R.best[E.id]))R.best[E.id]=at;try{localStorage.setItem('night3.rec',JSON.stringify(R))}catch(e){}
 hush();play(fixd?'good':'lose');setTimeout(()=>{if(S.over)play('ring')},900);speak(D[2],T[el[0]],{wait:2.6,text:el[1]});if(A)hum.gain.setTargetAtTime(.01,A.currentTime,1);
 $('game').hidden=true;$('end').hidden=false;$('ek').textContent=`${tr(E.no)} · ${tr(E.name)}${isNew?' · '+tr('새로운 결말'):''}`;$('et').textContent=tr(D[0]);$('ep').textContent=tr(D[1]);
 $('ec').innerHTML='<b></b>';$('ec').firstChild.textContent=tr(T[el[0]]+'의 전화');$('ec').append(tr(el[1]));
 $('es').innerHTML=[[fixd?sec(at.toFixed(1)):tr('실패'),'복구까지'],[Math.floor(S.fail).toLocaleString(),E.cnt],[ev+' / '+E.evN,'찾은 단서'],[S.trust+' / 5','동료 신뢰']].map(x=>`<div><b>${x[0]}</b><span>${tr(x[1])}</span></div>`).join('');
 const end=S.t,col={GREEN:'#3ecf7c',RED:'#ff3d2e',YELLOW:'#ffc93c',DOWN:'#8a7a88'},seg=f=>{let o='',s=0,c=f(S.hist[0]);S.hist.concat([null]).forEach(h=>{const n=h&&f(h);if(n!==c){const e=h?h[0]:end;o+=`<i style="left:${s/end*100}%;width:${(e-s)/end*100}%;background:${c}"></i>`;s=e;c=n}});return o};
 $('tl').innerHTML=[['cluster health',h=>col[h[1]]],[E.lanes[0],h=>h[2]?col.GREEN:col.RED],[E.lanes[1],h=>h[3]?col.GREEN:col.RED]].map(([n,f])=>`<div class="ln">${tr(n)}<div>${seg(f)}</div></div>`).join('');
 let lie=0;S.hist.forEach((h,i)=>{if(i&&h[1]=='GREEN'&&!h[2])lie+=h[0]-S.hist[i-1][0]});$('gap').textContent=tr(E.gap(lie.toFixed(1)));$('why').innerHTML=tr(E.why);$('src').textContent=tr(E.src);
 $('lk').href=NOTES()+E.link[0]+'/';$('lk').firstChild.textContent=tr(fixd?'이 장애를 실제로 진단하는 방법 읽기':'다음엔 막을 수 있게, 진단 순서 보기');$('lk').lastChild.textContent='Engineering Notes · '+tr(E.link[1]);
 $('logl').innerHTML=S.log.map(l=>`<li><time>${sec(l[0].toFixed(0))}</time><span>${tr(l[1])}</span></li>`).join('')||`<li><time>-</time><span>${tr('아무것도 하지 않았다')}</span></li>`;
 $('fx').innerHTML=E.FX.map((f,i)=>`<button data-i="${i}">${tr(f[0])}<span>${tr('눌러서 확인')}</span></button>`).join('');
 $('fx').onclick=e=>{const b=e.target.closest('button');if(!b)return;const f=E.FX[b.dataset.i];b.className=f[1]?'y':'x';b.lastChild.textContent=tr(f[2]);play(f[1]?'good':'bad')};
 $('dex').innerHTML=Object.keys(E.ENDS).map(q=>{const f=R.ends[E.id].includes(q);return `<li class="${f?'f':''} ${q==k?'n':''}">${tr(f?E.ENDS[q][0]:'아직 못 본 결말')}</li>`}).join('');
 $('nxt').textContent=tr('다음')+': '+tr(EPS[(EPS.indexOf(E)+1)%EPS.length].name);
 share=`${tr('새벽 3시 장애 당직')}, ${tr(E.no)} "${tr(E.name)}"\n${tr('결말')}: ${tr(D[0])}\n${fixd?`${tr('복구')} ${sec(at.toFixed(1))}`:tr('복구 실패')} · ${tr('단서')} ${ev}/${E.evN} · ${tr('신뢰')} ${S.trust}/5`;$('cp').textContent=tr('결과 복사');scrollTo(0,0);$('et').focus({preventScroll:true})}
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(share);$('cp').textContent=tr('복사했습니다')}catch(e){$('cp').textContent=tr('복사할 수 없습니다')}};
}

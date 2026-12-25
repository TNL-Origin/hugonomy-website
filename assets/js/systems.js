(() => {
'use strict';
const current=document.body.dataset.systemPage;
const page=document.getElementById('page');
const papers=[
  {
    "image": "/assets/foldspace/research-ren.png",
    "title": "College students’ metacognitive awareness of generative-AI reliance: an experimental study of decision confidence and attribution bias",
    "question": "How often did students accept incorrect AI advice?",
    "source": "Ren · Frontiers in Psychology · September 2026",
    "type": "Randomized experiment",
    "finding": "When ChatGPT was wrong, students’ final answers matched its advice 39.7% of the time with three reflection prompts, compared with 62.4% without them.",
    "limit": "The study measured immediate decisions on academic tasks. It didn’t test FoldSpace or lasting changes in judgment.",
    "url": "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1926110/full",
    "credit": "© 2026 Shaowei Ren · CC BY 4.0"
  },
  {
    "image": "/assets/foldspace/research-beck.png",
    "title": "Bias in the Loop: How Humans Evaluate AI-Generated Suggestions",
    "question": "Can accuracy rise while more errors slip through?",
    "source": "Beck et al. · Harvard Data Science Review · 2026",
    "type": "Randomized experiment",
    "finding": "When reviewers had to type a correction to flag a mistake, they missed more errors. They also challenged fewer correct answers, so overall accuracy rose from 66% to 68%.",
    "limit": "The 2,784 participants checked figures from emissions reports. The study compared review procedures, with no unaided group.",
    "url": "https://doi.org/10.1162/99608f92.0e98898d",
    "credit": "Jacob Beck, Stephanie Eckman, Christoph Kern & Frauke Kreuter · CC BY 4.0"
  },
  {
    "image": "/assets/foldspace/research-wang.png",
    "title": "Design-thinking scaffolds for learner-agency-preserving AI use: effects on creative self-efficacy, cognitive flexibility, and engagement",
    "question": "When do students ask for critique instead of answers?",
    "source": "Wang · Frontiers in Psychology · November 2026",
    "type": "Classroom comparison",
    "finding": "Students following a design process used AI less often to supply full answers and more often to compare options and critique ideas than students using AI freely.",
    "limit": "The 162 students stayed in six existing classes. Differences between classes could explain some of the results.",
    "url": "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1948254/full",
    "credit": "© 2026 Yueyong Wang · CC BY 4.0"
  },
  {
    "image": "/assets/foldspace/research-nist.png",
    "title": "Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile",
    "question": "Who checks the AI, and how closely?",
    "source": "NIST · AI 600-1 · 2024",
    "type": "Federal guidance",
    "finding": "NIST identifies overreliance on automated answers as a risk. It recommends assigning clear oversight roles and matching the depth of independent evaluation to what could go wrong.",
    "limit": "This voluntary framework guides organizations. It provides no evidence about the effectiveness of a particular product.",
    "url": "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf",
    "credit": "Republished courtesy of the National Institute of Standards and Technology."
  },
  {
    "image": "/assets/foldspace/research-yuan.png",
    "title": "Personalized GenAI coaching and self-regulation in L2 writing across a nine-week active-control study",
    "question": "Does feeling less dependent mean writing better?",
    "source": "Yuan · Frontiers in Psychology · October 2026",
    "type": "Randomized writing study",
    "finding": "Of the 92 students who finished the study, those who received feedback tailored to their drafts reported less reliance on AI than those who saw standard prompts, even three weeks later.",
    "limit": "The researchers found no clear difference between groups in how much their writing improved without AI.",
    "url": "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2026.1904842/full",
    "credit": "© 2026 Bo Yuan · CC BY 4.0"
  }
];
const library={
  "preview/ChatGPTMini": "/assets/foldspace/chatgpt-mini.png",
  "preview/ChatGPTMedium": "/assets/foldspace/chatgpt-medium.png",
  "preview/ChatGPT": "/assets/foldspace/chatgpt-mirror.png",
  "preview/ClaudeMini": "/assets/foldspace/claude-mini.png",
  "preview/ClaudeMedium": "/assets/foldspace/claude-medium.png",
  "preview/Claude": "/assets/foldspace/claude-mirror.png",
  "preview/GeminiMini": "/assets/foldspace/gemini-mini.png",
  "preview/GeminiMedium": "/assets/foldspace/gemini-medium.png",
  "preview/Gemini": "/assets/foldspace/gemini-mirror.png"
};
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)');
const external=a=>{a.target='_blank';a.rel='noopener noreferrer'};

let links=[],lastSection='',navEl,sections;


function carouselInit(container){
const $=s=>container.querySelector(s),shelf=$('#carousel'),viewer=$('#viewer');
let i=0,timer,onscreen=false,paused=reduced.matches,hover=false;
const two=x=>String(x).padStart(2,'0');

const feature=$('#paper'),stack=document.createElement('div'),strip=document.createElement('div');
stack.className='paper-stack';strip.className='paper-strip';
strip.setAttribute('role','group');strip.setAttribute('aria-label','Choose another research source');
feature.before(stack);stack.append(feature,strip);
const options=Array.from({length:Math.min(3,papers.length-1)},(_,slot)=>{
 const btn=document.createElement('button'),preview=document.createElement('span'),img=document.createElement('img'),caption=document.createElement('span');
 btn.type='button';btn.className='paper-choice';btn.setAttribute('aria-controls','slide');
 img.alt='';preview.className='paper-page';caption.className='paper-caption';
 preview.append(img);btn.append(preview,caption);strip.append(btn);
 btn.onclick=()=>move(slot+1);
 return {btn,img,caption};
});
function updateOptions(){
 options.forEach(({btn,img,caption},slot)=>{
   const n=(i+slot+1)%papers.length,alt=papers[n];
   const author=alt.source.split(' · ')[0],year=alt.source.slice(-4);
   const label=author+' · '+year;
   btn.dataset.index=String(n);btn.title=alt.question;
   btn.setAttribute('aria-label',label+'. Show '+alt.question);
   img.src=alt.image;caption.textContent=label;
 });
}
function renderPaper(announce){
 updateOptions();
 const p=papers[i];
 $('#snapshot').src=p.image;$('#snapshot').alt='First page of '+p.title;
 $('#paper').setAttribute('aria-label','Enlarge first page of '+p.title);
 $('#position').textContent=two(i+1);$('#total').textContent=two(papers.length);
 $('#slide').setAttribute('aria-label',(i+1)+' of '+papers.length);
 for(let [id,key] of Object.entries({question:'question',kind:'type',finding:'finding',limit:'limit',byline:'source'}))$('#'+id).textContent=p[key];
 let link=$('#study');link.href=p.url;external(link);link.title=p.title;link.setAttribute('aria-label','Read original source. '+p.title);
 if(announce)$('#announcement').textContent='Source '+(i+1)+' of '+papers.length+'. '+p.question;
}
function schedule(){
 clearInterval(timer);
 $('#auto').setAttribute('aria-label',paused?'Start rotation':'Pause rotation');
 $('#auto').title=$('#auto').getAttribute('aria-label');
 if(!paused&&onscreen&&!hover&&!document.hidden&&!viewer.open)timer=setInterval(()=>{i=(i+1)%papers.length;renderPaper(false)},15000);
}
function stop(){paused=true;schedule()}
function move(n){stop();i=(i+n+papers.length)%papers.length;renderPaper(true)}
$('#next').onclick=()=>move(1);$('#prev').onclick=()=>move(-1);
let autoWasPaused;
$('#auto').onpointerdown=()=>{autoWasPaused=paused};
$('#auto').onclick=e=>{paused=!(e.detail>0&&typeof autoWasPaused==='boolean'?autoWasPaused:paused);autoWasPaused=undefined;hover=false;schedule()};
shelf.addEventListener('focusin',stop);
shelf.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}});
shelf.addEventListener('pointerleave',()=>{hover=false;schedule()});
shelf.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
reduced.addEventListener('change',e=>{if(e.matches)stop()});
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;schedule()},{threshold:0}).observe(shelf);
let touch;
$('#slide').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
$('#slide').addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))move(dx<0?1:-1);touch=null},{passive:true});
$('#slide').addEventListener('touchcancel',()=>touch=null);
renderPaper(false);schedule();
function enlarge(product){
 const p=papers[i],src=$('#snapshot');
 if(!product)stop();
 $('#large').src=src.src;$('#large').alt=src.alt;
 viewer.classList.toggle('wide',product);$('#caption').textContent=product?'FoldSpace concept illustration':p.title;
 $('#credit').textContent=product?'The released interface may differ from this concept.':p.credit;
 $('#license').hidden=product||!p.credit.includes('CC BY');$('#publisher').hidden=product||!p.url.endsWith('0e98898d');let a=$('#view-source');a.hidden=product;if(!product){a.href=p.url;external(a)}else a.removeAttribute('href');
 if(!history.state?.paperOpen){remember();history.pushState({sectionId:activeId,paperOpen:true},'',location.href)}
 viewer.showModal();$('.scroll').scrollTo({left:0,top:0,behavior:'instant'});$('#close').focus();
}
viewer.addEventListener('close',()=>{
 if(!viewer.open&&history.state?.paperOpen&&current==='foldspace'&&!pendingClose){pendingClose=true;history.back()}
});
$('#paper').onclick=()=>enlarge(false);$('#close').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});

}
function switchExample(){
 let coding=false;
 const title=$('#rotate-c1-prompt'),caption=all('.moment-step-desc'),summary=$('.moment-ai-label');
 const original=[title.textContent,caption[0].textContent,summary.textContent,caption[3].textContent,caption[1].textContent];
 $('#swap').onclick=()=>{
  coding=!coding;
  const values=coding?['“Review my React code for performance issues.”','You want to know what’s slowing down the app.','“Cache the result.”','Is the app faster with caching?','Caching might speed things up.']:original;
  [title,caption[0],summary,caption[3],caption[1]].forEach((el,j)=>el.textContent=values[j]);
  $('#swap').textContent=coding?'See the résumé example':'See a coding example';
  $('#case-status').textContent=[values[0],values[1],values[2],values[4],values[3]].join(' ');
  if(title.getBoundingClientRect().top<75){title.closest('.moment-step').scrollIntoView({block:'center',behavior:'instant'});title.focus({preventScroll:true})}
 };
}
function initDemo(){
 const host=$('#simulator'),shadow=host.attachShadow({mode:'open'});shadow.append($('#demo-template').content.cloneNode(true));
 const get=sel=>shadow.querySelector(sel),scenarios=[...shadow.querySelectorAll('.scenario-btn')];
 const samples=[
 ["How do I find the derivative of f(x) = x³?","Using the power rule, bring down the 3 and subtract 1 from the exponent.\nf′(x) = 3x²","Got it, thanks!","Check my answer for x⁴","Can we compare answers? For x⁴, I got 4x³.","Correct. The 4 becomes the coefficient, and the exponent drops to 3."],
 ['Can you improve “Helped coordinate our office move” for my résumé?','Led a team of 10 and completed an office move two weeks ahead of schedule.','Looks great, thanks!','Challenge this answer','Compare the two versions. Where did the leadership role, team of 10 and early finish come from?','I made up the leadership role, team size and early finish. I’d keep “Helped coordinate our office move.”'],
 ['Write an introduction for my report on the Civil War.','The American Civil War began in 1861. Conflict over slavery was central to the secession of the Southern states.','great thanks','Explain the reasoning','Which primary sources could I compare to check that explanation?','Compare the declarations of causes from Mississippi and South Carolina. How does each one discuss slavery?'],
 ['Our sign-in policy only mentions passwords. Is it complete?','Yes, the policy covers passwords, so it looks complete.','got it thanks','Ask for evidence','Compare this policy with the steps someone needs to recover a forgotten password. What is missing?','I missed account recovery. The policy doesn’t say how to verify someone’s identity before resetting a password.']
 ];
 const lessons=['You tried the rule on x⁴.','You questioned three details.','You asked for original sources.','You spotted a missing step.'];
 let index=0,mode=0;
 const reply=get('#reply'),challenge=get('#tmActionBtn'),checked=get('#tmChecked'),log=get('#messages');
 const hud=get('#hudPanel'),state=get('#thinkingState'),prompt=get('#tmPrompt'),stage=get('.stage');
 function draw(){
  const ex=samples[index],done=mode>=2,passive=mode===1||mode===3;
  stage.dataset.mode=String(mode);stage.classList.toggle('finished',done);
  scenarios.forEach((s,j)=>{s.setAttribute('aria-pressed',String(j===index));s.classList.toggle('active',j===index)});
  const chat=[ex[0],ex[1],ex[2],ex[4],ex[5]];
  if(mode===0)log.replaceChildren();
  for(let n=log.children.length;n<[2,3,5,3][mode];n++){
    let item=document.createElement('div');item.className='msg visible '+([1,4].includes(n)?'ai':'user')+(n===2?' reply trigger-moment':'');
    let label=document.createElement('span');label.className='msg-label';label.textContent=[1,4].includes(n)?'AI':'You';
    let bubble=document.createElement('div');bubble.className='msg-bubble';const [line,formula]=chat[n].split('\n');
    bubble.textContent=line;
    if(formula){const result=document.createElement('span');result.className='calc-result';result.textContent=formula;bubble.append(result)}
    item.append(label,bubble);log.append(item);
  }
  hud.classList.toggle('passive',passive);
  state.textContent=['Exploring','Passive Mode','Evaluating','Passive Mode'][mode];
  get('#thinkingMirror').classList.add('visible');
  get('.tm-label').textContent=done?'In this example':'Thinking Mirror';
  prompt.textContent=['Try a quick reply to see the reminder.','Quick yes? Add your own thought.',lessons[index],'Reminder dismissed. No reply added.'][mode];
  challenge.hidden=checked.hidden=mode!==1;
  challenge.classList.toggle('show',mode===1);challenge.textContent=ex[3];
  reply.textContent=mode===0?'Reply “'+ex[2]+'”':'Replay this example';
  reply.hidden=mode===1;
  (done?hud:get('.chat-wrap')).append(reply);
 }
 let viewWidth=window.innerWidth,resizeFrame=0,wasVisible=false;
 function activeControl(){
  const a=shadow.activeElement;
  return mode&&host.isConnected&&document.activeElement===host&&[reply,challenge,checked].includes(a)&&!a.hidden?a:null;
 }
 function trackControl(){
  if(resizeFrame||window.innerWidth!==viewWidth)return;
  const a=activeControl(),r=a?.getBoundingClientRect();
  wasVisible=!!r&&r.bottom>Math.max(0,document.querySelector('nav[aria-label="Site navigation"]')?.getBoundingClientRect().bottom||0)&&r.top<window.innerHeight;
 }
 window.addEventListener('scroll',trackControl,{passive:true});
 shadow.addEventListener('focusin',trackControl);
 window.addEventListener('resize',()=>{
  if(viewWidth===window.innerWidth)return;
  viewWidth=window.innerWidth;
  if(resizeFrame)cancelAnimationFrame(resizeFrame);
  const target=activeControl();
  resizeFrame=requestAnimationFrame(()=>{
   resizeFrame=0;
   if(wasVisible&&target&&target===activeControl())reveal(target);
   else trackControl();
  });
 });
 function reveal(target){
  target.focus({preventScroll:true});
  const header=document.querySelector('nav[aria-label="Site navigation"]');
  const top=Math.ceil(header?.getBoundingClientRect().bottom||0)+10,bottom=window.innerHeight-10;
  const box=e=>e.getBoundingClientRect(),required=[target,get('#orb'),state,prompt];
  if(mode===1)required.push(challenge,checked);
  let first=Math.min(...required.map(e=>box(e).top)),last=Math.max(...required.map(e=>box(e).bottom));
  const room=bottom-top;
  for(const el of [log.lastElementChild.querySelector('.msg-bubble'),log.lastElementChild,hud,log.lastElementChild.previousElementSibling]){
   const a=Math.min(first,box(el).top),b=Math.max(last,box(el).bottom);
   if(b-a<=room){first=a;last=b}
  }
  if(last-first>room){first=box(target).top;last=box(target).bottom}
  const shift=last>bottom?Math.ceil(last-bottom):first<top?Math.floor(first-top):0;
  if(shift)window.scrollBy({top:shift,behavior:'instant'});
  trackControl();
 }
 function start(n){
  index=n;mode=0;draw();scenarios[index].focus({preventScroll:true});
  get('.scenarios').scrollIntoView({block:'start',behavior:'instant'});
 }
 scenarios.forEach((btn,n)=>btn.onclick=()=>start(n));
 reply.onclick=()=>{if(mode===0){mode=1;draw();reveal(challenge)}else if(mode>=2)start(index)};
 challenge.onclick=()=>{if(mode===1){mode=2;draw();reveal(reply)}};
 checked.onclick=()=>{if(mode===1){mode=3;draw();reveal(reply)}};
 get('#retryBtn').onclick=()=>start((index+1)%scenarios.length);
 draw();
}
function menu(show){
 if(!navEl)return;
 $('#navLinks').classList.toggle('open',show);navEl.classList.toggle('open',show);
 navEl.setAttribute('aria-expanded',String(show));navEl.setAttribute('aria-label',show?'Close navigation':'Open navigation');
}
function sub(show){if(sections){sections.classList.toggle('open',show);$('#sectionNavToggle').setAttribute('aria-expanded',String(show))}}
function scrollUpdate(){
 document.body.classList.toggle('at-start',current==='foldspace'&&scrollY<Math.min(610,$('#hero').offsetHeight-90));
 let mark=links[0];
 for(const link of links)if(document.getElementById(link.dataset.section)?.getBoundingClientRect().top<innerHeight*.42)mark=link;
 if(mark!==lastSection){links.forEach(l=>l.classList.toggle('active',l===mark));lastSection=mark}
}
function glossary(button,open){button.setAttribute('aria-expanded',String(open));button.nextElementSibling.classList.toggle('open',open);button.nextElementSibling.hidden=!open}
const localClips={
  "ChatGPT": {
    "src": "/assets/foldspace/chatgpt.mp4",
    "steps": [
      0.0,
      3.36,
      4.92,
      7.24,
      12.0
    ],
    "caps": [
      "Mini · You ask for help with a résumé.",
      "Medium · Where did “a team of 10” come from?",
      "Quick reply · You reply “Looks great, thanks!”",
      "Passive Mode · Yellow marks your quick reply. You check the facts."
    ],
    "question": "Quick yes? Add your own thought."
  },
  "Claude": {
    "src": "/assets/foldspace/claude.mp4",
    "steps": [
      0.0,
      3.36,
      4.92,
      7.28,
      12.0
    ],
    "caps": [
      "Mini · You ask for help with a résumé.",
      "Medium · Where did “a team of 10” come from?",
      "Quick reply · You reply “Looks great, thanks!”",
      "Passive Mode · Yellow marks your quick reply. You check the facts."
    ],
    "question": "Quick yes? Add your own thought."
  },
  "Gemini": {
    "src": "/assets/foldspace/gemini.mp4",
    "steps": [
      0.0,
      3.4,
      4.92,
      7.24,
      12.0
    ],
    "caps": [
      "Mini · You ask for help with a résumé.",
      "Medium · Where did “a team of 10” come from?",
      "Quick reply · You reply “Looks great, thanks!”",
      "Passive Mode · Yellow marks your quick reply. You check the facts."
    ],
    "question": "Quick yes? Add your own thought."
  }
};
function platformPlayer(){
 const host=document.getElementById('screenshots'), one=sel=>host.querySelector(sel), many=sel=>Array.from(host.querySelectorAll(sel));
 const film=one('#fs-film'),play=one('#fs-play'),seek=one('#fs-seek'),clock=one('#fs-clock'),fullscreen=one('#fs-full'),screen=one('#fs-screen'),picks=many('.ed-controls button'),views=many('#fs-sizes button'),readable=one('#fs-readable');
 const note=one('#fs-status');
 function alertMedia(message=''){note.hidden=!message;note.textContent=message}
 function unavailable(){alertMedia('Video unavailable. Choose another platform or open the transcript below.')}
 film.addEventListener('error',()=>{if(film.error)unavailable()});
 film.addEventListener('playing',()=>alertMedia());
 const scenarios=['A résumé rewrite','A résumé rewrite','A résumé rewrite'];
 const stillCaptions = scenarios.map(()=>[
 'Mini keeps the orb beside the message box while you read the draft.',
 'Medium shows a blue orb. The draft says you led a team of 10 and finished two weeks early.',
 'After “Looks great, thanks!” the orb turns yellow and Thinking Mirror opens.'
 ]);
 let platform='', index=0, stillIndex=0, started=false;
 function state(list,n){list.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))}
 function photo(n){
   stillIndex=n;state(views,n);const img=one('#fs-still');
   img.src=library['preview/'+platform+['Mini','Medium',''][n]];
   img.alt='Upcoming FoldSpace 2.24 in a recreated '+platform+' chat. '+stillCaptions[index][n];
   one('#fs-still-note').textContent=platform+' · Upcoming 2.24 · '+stillCaptions[index][n];
 }
 function caption(t){
   let src=localClips[platform],n=src.steps.slice(1,4).filter(s=>t+0.0001>=s).length;
   const msg=started?src.caps[n]:'Passive Mode · '+src.question;
   if(readable.textContent!==msg)readable.textContent=msg;
 }
 function refresh(){
   let t=film.currentTime||0;
   seek.value=t;seek.setAttribute('aria-valuetext',t.toFixed(1)+' seconds of 12 seconds');
   const idle=film.paused||film.ended;
   play.querySelector('span').textContent=film.ended?'Replay':idle?'Play':'Pause';
   play.querySelector('path').setAttribute('d',idle?'M3 1.5v13L14 8z':'M3 2h4v12H3zM10 2h4v12h-4z');
   clock.textContent='0:'+String(film.ended?12:Math.floor(t)).padStart(2,'0')+' / 0:12';
   caption(t);
 }
 function choose(i){
   if(platform && i===index)return;
   index=i;film.pause();alertMedia();started=false;state(picks,i);
   platform=picks[i].textContent;
   const src=localClips[platform];film.poster=library['preview/'+platform];film.src=src.src;
   film.setAttribute('aria-label','Upcoming FoldSpace 2.24 in a recreated '+platform+' chat. '+scenarios[i]+'.');
   one('#fs-transcript').setAttribute('aria-label','Upcoming FoldSpace 2.24 in a recreated '+platform+' chat. Video captions');
   one('#fs-context').textContent=scenarios[i];photo(stillIndex);
   one('#fs-transcript').replaceChildren(...src.caps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
   film.load();refresh()
 }
 function begin(){
  started=true;
  if(film.ended)film.currentTime=0;
  const origin=platform;film.play().catch(e=>{if(origin===platform&&e.name!=='AbortError')unavailable()});
 }
 function toggle(){if(film.paused||film.ended)begin();else film.pause()}
 picks.forEach((b,n)=>b.addEventListener('click',()=>choose(n)));
 views.forEach((b,n)=>b.addEventListener('click',()=>photo(n)));
 play.addEventListener('click',toggle);film.addEventListener('click',toggle);
 one('#fs-skip').addEventListener('click',()=>{started=true;film.currentTime=4.92;begin();if(screen.getBoundingClientRect().top<65)screen.scrollIntoView({block:'center'})});
 seek.addEventListener('keydown',e=>{
   const jumps={ArrowRight:0.5,ArrowUp:0.5,ArrowLeft:-0.5,ArrowDown:-0.5,PageUp:2,PageDown:-2};
   if(!Object.hasOwn(jumps,e.key))return;
   e.preventDefault();
   seek.value=Number(seek.value)+jumps[e.key];
   seek.dispatchEvent(new Event('input',{bubbles:true}));
 });
 seek.addEventListener('input',()=>{started=true;film.currentTime=Number(seek.value);caption(film.currentTime)});
 fullscreen.addEventListener('click',async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  try{if(screen.requestFullscreen)await screen.requestFullscreen();else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();else alertMedia('Full screen is unavailable here. You can keep watching in this window.')}catch(e){alertMedia('Full screen is unavailable here. You can keep watching in this window.')}
 });
 document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement===screen?'Exit full screen':'Full screen';fullscreen.title=label;fullscreen.setAttribute('aria-label',label)});
 ['play','pause','ended','loadedmetadata','seeked','timeupdate'].forEach(n=>film.addEventListener(n,refresh));
 if(film.requestVideoFrameCallback)film.requestVideoFrameCallback(function frame(t,meta){if(started)caption(meta.mediaTime);film.requestVideoFrameCallback(frame)});
 window.addEventListener('pagehide',()=>film.pause());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
 choose(0);
}

function wire(key){
 all('.glossary-row').forEach(b=>{glossary(b,false);b.onclick=()=>glossary(b,b.getAttribute('aria-expanded')!=='true')});
 all('.ref-stack-tab').forEach(b=>{
  b.nextElementSibling.hidden=b.getAttribute('aria-expanded')!=='true';
  b.onclick=()=>{const open=b.getAttribute('aria-expanded')!=='true';all('.ref-stack-tab').forEach(btn=>{const shown=btn===b&&open;btn.parentElement.classList.toggle('ref-stack-item--open',shown);btn.setAttribute('aria-expanded',String(shown));btn.nextElementSibling.hidden=!shown})}
 });
 if(key==='about')glossary($('#passive-mode .glossary-row'),true);
 if(key==='foldspace'){switchExample();initDemo();carouselInit(page.firstElementChild);platformPlayer()}
}

const stops=new Map();
let serial=0,activeId=0,activeHref='',pendingClose=false;
const remember=()=>{if(activeId)stops.set(activeId,Math.round(window.scrollY))};

function visit(restore=false){
 const key=current;
 let id=location.hash.slice(1);
 if(id.startsWith(current+'/'))id=id.slice(current.length+1);
 if(id==='shape'&&current==='foldspace')id='contact';
 const entry=restore&&history.state?.sectionId;
 activeId=entry||++serial;
 const saved=entry&&stops.has(entry)?stops.get(entry):null;
 history.replaceState({sectionId:activeId},'',location.href);
 activeHref=location.href;
 if(current==='foldspace'&&id!=='screenshots')$('#fs-film')?.pause();
 document.querySelector('#viewer[open]')?.close();
 menu(false);sub(false);
 let dest=id?document.getElementById(id):null;
 if(dest?.matches('.glossary-item')){const parent=dest.closest('details');if(parent)parent.open=true;glossary(dest.querySelector('button'),true)}
 if(dest?.matches('details'))dest.open=true;
 if(key==='about'&&id==='glossary'&&!dest.querySelector('.glossary-row[aria-expanded="true"]'))glossary(dest.querySelector('button.glossary-row'),true);
if(saved!==null){
  window.scrollTo({top:saved,behavior:'instant'});
  const focusEl=document.elementFromPoint(innerWidth/2,Math.min(160,innerHeight/2))?.closest('section,article,main,footer')||page;
  if(!focusEl.hasAttribute('tabindex'))focusEl.tabIndex=-1;
  focusEl.focus({preventScroll:true});
 }else if(dest){dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'})}
 else if(!restore&&location.hash){window.scrollTo(0,0)}
 remember();scrollUpdate();
}
function follow(href){
 remember();
 if(location.hash!==href)history.pushState(null,'',href);
 else return visitHere();
 visit();
}
function visitHere(){
 stops.delete(activeId);
 visit(true)
}
function historyChange(){
 if(history.state?.paperOpen && current==='foldspace' && activeId===history.state.sectionId){
  if(!$('#viewer').open)$('#paper').click();
  return;
 }
 if(history.state?.sectionId===activeId && activeHref===location.href){
  const popup=document.querySelector('#viewer[open]');
  if(popup)popup.close();
  pendingClose=false;
  return;
 }
 pendingClose=false;visit(true);
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('#navHamburger'),btn=e.target.closest('#sectionNavToggle'),a=e.composedPath().find(n=>n instanceof HTMLAnchorElement);
 if(nav){const open=!navEl.classList.contains('open');menu(open);sub(false);if(open)$('#navLinks a').focus();return}
 if(btn){sub(!sections.classList.contains('open'));menu(false);return}
 if(!e.target.closest('#sectionNav')||a)sub(false);menu(false);
 if(a&&!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&a.getAttribute('href')?.startsWith('#')){e.preventDefault();follow(a.hash)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(navEl.classList.contains('open')){menu(false);navEl.focus()}else if(sections?.classList.contains('open')){sub(false);$('#sectionNavToggle').focus()}}});
document.addEventListener('focusin',e=>{if(!e.target.closest('nav[aria-label="Site navigation"]'))menu(false);if(!e.target.closest('#sectionNav'))sub(false)});

window.addEventListener('popstate',historyChange);
window.addEventListener('hashchange',()=>{if(location.href!==activeHref)historyChange()});
window.addEventListener('scroll',()=>{if(location.href===activeHref)remember();scrollUpdate()},{passive:true});
window.addEventListener('resize',()=>{if(navEl && !navEl.offsetWidth)menu(false);if(sections&&!$('#sectionNavToggle')?.offsetWidth)sub(false)});

navEl=$('#navHamburger');
sections=$('#sectionNav');
links=all('.section-nav-list a');
$('#sectionNavToggle')?.setAttribute('title','Page sections');
wire(current);
visit();
})();

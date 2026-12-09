// Smoke test: node test/smoke.js (needs: npm i jsdom). Loads the app with no window.claude and exercises the main flows.
const fs=require('fs');const {JSDOM,VirtualConsole}=require('jsdom');
let html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const seed=fs.readFileSync(require('path').join(__dirname,'..','seed.js'),'utf8');
html=html.replace('<script src="seed.js"></script>','<script>'+seed+'</script>');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))errors.push(e.message);});vc.on('error',e=>errors.push(String(e)));
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://example.org/',virtualConsole:vc});
const w=dom.window,d=w.document;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const txt=()=>(d.querySelector('#app')||d.body).textContent;const click=s=>{const e=d.querySelector(s);if(!e)throw new Error('missing '+s);e.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));};
function assert(c,m){if(!c){console.log('FAIL -',m);process.exitCode=1}else console.log('ok -',m);}
(async()=>{await sleep(1500);
 assert(/Upper body \(example\)/.test(txt())&&/Legs \(example\)/.test(txt()),'demo sessions shown');
 assert(!/Claude/.test(txt()),'no Claude text on home');
 const S=w.__wb.S;assert(Object.keys(S.lib).length>80,'exercise library loaded: '+Object.keys(S.lib).length);
 click('[data-act="open"][data-sid="DEMO-UPPER"]');assert(/Before you start/.test(txt())&&/Body scan/.test(txt()),'pre screen');
 click('[data-act="begin"]');if(d.querySelector('[data-act="warmDone"]'))click('[data-act="warmDone"]');
 assert(/Chest Press|chest press/i.test(txt()),'first exercise intro');
 click('[data-act="sets"]');click('[data-act="startSet"]');await sleep(20);click('[data-act="endSet"]');
 const r=d.querySelector('[data-bind="ed.reps"]');r.value='10';r.dispatchEvent(new w.Event('input',{bubbles:true}));
 const ld=d.querySelector('[data-bind="ed.load"]');if(ld){ld.value='40';ld.dispatchEvent(new w.Event('input',{bubbles:true}));}
 click('[data-act="rir"][data-v="3"]');click('[data-act="logset"]');await sleep(4000);
 const db=JSON.parse(w.localStorage.getItem('wb-local-db-v1'));
 assert(db&&db.logs&&db.logs['DEMO-UPPER']&&db.logs['DEMO-UPPER'].blocks[0].sets.length===1,'set saved to local db');
 S.ui.view='day';S.ui.day=null;w.__wb.render();assert(/Morning|Evening/.test(txt())&&!/Log food/.test(txt()),'day view ok');
 S.ui.view='score';S.ui.wk=0;w.__wb.render();assert(/Weekly scorecard/.test(txt()),'scorecard ok');
 S.ui.view='import';w.__wb.render();assert(/Paste a plan/.test(txt())&&!/Claude/.test(txt()),'import view ok');
 console.log('errors:',errors.length?errors:'none');process.exit(errors.length||process.exitCode?1:0);})();

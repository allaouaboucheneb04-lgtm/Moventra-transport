const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const root=path.resolve(__dirname,'..');
const files=fs.readdirSync(root),results=[];
const populated=process.env.POPULATED==='1';
let checks=0;
function check(value,msg){assert.ok(value,msg);checks++;}
async function pageTest(file){
 const errors=[],writes=[],callbacks=[],timers=[];let id=0,failNextWrite=false;
 const html=fs.readFileSync(path.join(root,file),'utf8');
 const dom=new JSDOM(html,{url:'https://www.moventratransport.ca/'+file+(populated&&file==='invite.html'?'?code=TEST':''),runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:new VirtualConsole()});
 const w=dom.window;w.alert=()=>{};w.confirm=()=>true;w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLCanvasElement.prototype.getContext=()=>({setTransform(){},drawImage(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}});w.HTMLCanvasElement.prototype.toDataURL=()=>'';
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.setInterval=()=>0;w.setTimeout=(fn,ms)=>{if(ms<1000)timers.push(fn);return 0};w.clearTimeout=()=>{};w.fetch=async()=>({ok:true,status:200,json:async()=>[],text:async()=>''});w.AbortSignal.timeout=()=>undefined;
 w.sessionStorage.setItem('moventra_admin_verified',JSON.stringify({uid:'u1'}));w.addEventListener('error',e=>errors.push(e.error?.message||e.message));
 const user={uid:'u1',email:'test@example.invalid'},role=file==='employe.html'?'employe':'admin';
 const today='2026-10-29';
 const fixtures={users:[{id:'u1',role,active:true,name:'Test'},{id:'e1',role:'employe',active:true,name:'Employé',email:'employee@example.invalid'}],demandes_soumission:[{id:'q1',nom:'Client <test>',name:'Client <test>',email:'client@example.invalid',telephone:'5141234567',date:today,address:'Montréal',service:'Déménagement',status:'nouveau',createdAt:{seconds:1793232000},inventory:{box:{label:'Boîte',qty:2}},inventoryEstimate:{volumeM3:3}}],taches:[{id:'t1',quoteId:'q2',clientName:'Client mission',service:'Transport',date:today,status:'a_planifier',employeeId:'u1',address:'Montréal'}],factures:[{id:'f1',numero:'FACT-TEST',clientNom:'Client facture',clientEmail:'client@example.invalid',date:today,echeance:today,statut:'payée',sous:'100.00',tps:'5.00',tvq:'9.98',total:'114.98',services:[{desc:'Service',qty:1,prix:100,total:100}]}],devis:[{id:'d1',quoteId:'q1',number:'DEV-TEST',clientName:'Client devis',status:'envoye',total:114.98,lines:[{description:'Service',qty:1,unitPrice:100}]}],invites:[{id:'TEST',email:user.email,name:'Invité',status:'pending'}]};
 function collectionName(ref){if(Array.isArray(ref))return collectionName(ref[0]);if(ref?.args)return ref.args.find(x=>typeof x==='string')||collectionName(ref.args[0]);return '';}
 const snapOf=x=>({id:x.id,exists:()=>true,data:()=>x});
 const documentSnap=ref=>{const name=collectionName(ref);const found=fixtures[name]?.find(x=>x.id===ref.id);return found&&(name==='users'||populated)?snapOf(found):{id:ref.id,exists:()=>false,data:()=>({})};};
 const collectionSnap=ref=>{const docs=populated?(fixtures[collectionName(ref)]||[]).map(snapOf):[];return {docs,size:docs.length,empty:!docs.length,forEach:fn=>docs.forEach(fn),docChanges:()=>[]};};
 const empty={docs:[],forEach(){},docChanges:()=>[],size:0,empty:true};
 class TimestampSentinel { constructor(){this._methodName='serverTimestamp';} }
 const api={firebaseConfig:{},ROLES_COLLECTION:'users',QUOTES_COLLECTION:'demandes_soumission',TASKS_COLLECTION:'taches',getApp:()=>({}),initializeApp:()=>({}),getApps:()=>[],getAuth:()=>({currentUser:user}),getFirestore:()=>({}),onAuthStateChanged:(a,cb)=>{callbacks.push(()=>cb(user));return ()=>{}},getDoc:async r=>documentSnap(r),getDocs:async ref=>collectionSnap(ref),onSnapshot:(r,cb)=>{callbacks.push(()=>cb(collectionSnap(r)));return ()=>{}},doc:(...args)=>({args,id:typeof args.at(-1)==='string'?args.at(-1):'id'+(++id)}),collection:(...args)=>({args}),query:(...args)=>args,where:(...args)=>args,orderBy:(...args)=>args,serverTimestamp:()=>new TimestampSentinel(),arrayUnion:(...x)=>x,setDoc:async(...x)=>writes.push(x),updateDoc:async(...x)=>writes.push(x),addDoc:async(...x)=>{if(failNextWrite){failNextWrite=false;throw new Error("Erreur réseau simulée");}writes.push(x);return {id:'new'+(++id)}},signOut:async()=>{},setPersistence:async()=>{},browserSessionPersistence:{},signInWithEmailAndPassword:async()=>({user}),createUserWithEmailAndPassword:async()=>({user}),updateProfile:async()=>{},writeBatch:()=>({set(...x){writes.push(x)},update(...x){writes.push(x)},async commit(){}}),runTransaction:async(db,cb)=>cb({get:async r=>documentSnap(r),set(...x){writes.push(x)},update(...x){writes.push(x)}})};
 const context=dom.getInternalVMContext(),modules=new Map();
 async function getModule(key,source){if(modules.has(key))return modules.get(key);let mod;
 if(key.startsWith('https://www.gstatic.com')){mod=new vm.SyntheticModule(Object.keys(api),function(){for(const [k,v] of Object.entries(api))this.setExport(k,v)},{context,identifier:key});modules.set(key,mod);return mod;}
 source??=fs.readFileSync(key,'utf8');mod=new vm.SourceTextModule(source,{context,identifier:key,importModuleDynamically:async(spec,parent)=>{const m=await resolve(spec,parent);if(m.status==='unlinked')await m.link(resolve);if(m.status==='linked')await m.evaluate();return m;}});modules.set(key,mod);return mod;}
 async function resolve(spec,parent){return getModule(spec.startsWith('http')?spec:path.resolve(path.dirname(parent.identifier),spec.split('?')[0]));}
 for(const [i,s] of [...w.document.scripts].entries()){
 if(s.src&&new URL(s.src).origin!==w.location.origin)continue;
 const filename=s.src?path.join(root,new URL(s.src).pathname):path.join(root,file+'.inline'+i+'.js');
 const code=s.src?fs.readFileSync(filename,'utf8'):s.textContent;
 try{if(s.type==='module'){const m=await getModule(filename,code);if(m.status==='unlinked')await m.link(resolve);await m.evaluate();}else new vm.Script(code,{filename,importModuleDynamically:async(spec)=>{const m=await getModule(spec.startsWith('http')?spec:path.resolve(root,spec));if(m.status==='unlinked')await m.link(resolve);if(m.status==='linked')await m.evaluate();return m;}}).runInContext(context);}catch(e){errors.push(e.stack)}
 }
 for(let i=0;i<callbacks.length&&i<30;i++)try{await callbacks[i]()}catch(e){errors.push(e.stack)}
 await new Promise(r=>setImmediate(r));
 // Meaningful regressions using rendered forms and the actual page code.
 if(file==='index.html'){
  const row=w.document.querySelector('.counterRow');row.querySelector('[data-plus]').click();check(row.querySelector('input').value==='1','inventory increment');row.querySelector('[data-minus]').click();row.querySelector('[data-minus]').click();check(row.querySelector('input').value==='0','inventory lower bound');
  const form=w.document.querySelector('#quoteForm');for(const el of form.querySelectorAll('[required]')){if(el.tagName==='SELECT')el.selectedIndex=1;else el.value=el.type==='email'?'client@example.invalid':el.type==='date'?'2026-12-01':el.type==='tel'?'5141234567':'Client';}
  failNextWrite=true;form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setImmediate(r));check(!w.document.querySelector('#submitBtn').disabled,'failed submission unlocks retry');check(w.document.querySelector('#formStatus').textContent.includes('pas pu'),'failure shown to user');
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setImmediate(r));check(writes.some(x=>x[1]?.createdAt instanceof TimestampSentinel),'server timestamp sentinel preserved');

 }
 if(file==='devis.html'){
  w.document.querySelector('.desc').value='Service';w.document.querySelector('.qty').value='1';w.document.querySelector('.price').value='100';w.document.querySelector('.price').dispatchEvent(new w.Event('input'));
  check(w.document.querySelector('#totalLabel').textContent.includes('114,98'),'estimate cent-rounded total');
  w.document.querySelector('.qty').value='0';w.document.querySelector('.qty').dispatchEvent(new w.Event('input'));check(w.document.querySelector('#totalLabel').textContent.includes('0,00'),'zero quantity');
  w.document.querySelector('#clientName').value='Client';await w.document.querySelector('#saveDraftBtn').onclick();check(writes.some(x=>x[1]?.lines?.[0]?.qty===0),'saved quantity zero');
 }
 if(file==='facturation.html'){
  w.document.querySelector('.ligne-desc').value='Service';w.document.querySelector('.ligne-prix').value='100';w.document.querySelector('.ligne-qty').value='0';w.calcTotaux();check(w.document.querySelector('#totalFacture').textContent==='0.00$','invoice zero total');
  w.document.querySelector('#factClientNom').value='Client';await w.document.querySelector('#btnSauvegarderFacture').onclick(new w.Event('click'));check(writes.some(x=>x[1]?.services?.[0]?.qty===0),'invoice persists zero');
 }
 if(file==='employes.html'&&!populated)check(w.document.querySelector('#employeesList').textContent.includes('Aucun employé'),'employee empty state');
 if(file==='employe.html'&&populated){const button=w.document.querySelector('[data-status]');check(!!button,'employee task rendered');button.click();await new Promise(r=>setImmediate(r));check(writes.some(x=>x[1]?.status==='en cours'),'employee begins task');}
 if(file==='soumissions.html'&&populated){w.document.querySelector('[data-accept]').click();w.document.querySelector('#acceptedDate').value=today;await w.document.querySelector('#acceptForm').onsubmit({preventDefault(){},submitter:w.document.querySelector('#acceptForm button[type=submit]')});check(writes.some(x=>x[1]?.status==='acceptee'),'quote accepted');check(writes.some(x=>x[1]?.status==='a_planifier'),'mission created');}
 if(file==='dispatch.html'&&populated){const select=w.document.querySelector('[data-task-select]');select.value='e1';await w.document.querySelector('[data-task-assign]').onclick();check(writes.some(x=>x[1]?.employeeId==='e1'),'existing mission assigned');}
 if(file==='calendrier.html')check(w.document.querySelector('#monthView').children.length===49,'calendar grid renders');
 results.push({page:file,errors});dom.window.close();
}
(async()=>{for(const file of files.filter(f=>f.endsWith('.html')))await pageTest(file);console.log(JSON.stringify({populated,checks,results},null,2));if(results.some(x=>x.errors.length))process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});

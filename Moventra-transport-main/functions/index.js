const {onDocumentCreated}=require('firebase-functions/v2/firestore');
const {defineSecret}=require('firebase-functions/params');
const admin=require('firebase-admin');admin.initializeApp();
const oneSignalKey=defineSecret('ONESIGNAL_REST_API_KEY');
exports.notifyNewQuote=onDocumentCreated({document:'demandes_soumission/{id}',secrets:[oneSignalKey]},async event=>{
 const x=event.data.data();
 const admins=await admin.firestore().collection('users').where('role','==','admin').get();
 const ids=[...new Set(admins.docs.filter(d=>d.data().active!==false).map(d=>d.data().oneSignalId).filter(Boolean))];
 if(!ids.length) { console.warn('Aucun administrateur abonné aux notifications'); return; }
 const body={app_id:'b7dc3eab-b127-47dd-9ad4-71295880fd34',include_subscription_ids:ids,headings:{fr:'Nouvelle soumission Moventra',en:'New Moventra quote'},contents:{fr:`${x.nom||'Client'} — ${x.service||'Service'} — ${x.telephone||''}`,en:`${x.nom||'Client'} — ${x.service||'Service'} — ${x.telephone||''}`},url:'https://www.moventratransport.ca/admin.html'};
 const r=await fetch('https://api.onesignal.com/notifications',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Key '+oneSignalKey.value()},body:JSON.stringify(body)});if(!r.ok)throw new Error(await r.text());
});

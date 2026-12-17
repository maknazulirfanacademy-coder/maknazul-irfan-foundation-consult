const SERVICES=[["Aqīqah","Support with planning an Aqīqah gathering and related arrangements.","https://upload.wikimedia.org/wikipedia/commons/a/a0/Baby%27s_naming_ceremony_24.jpg"],["Nikāḥ","Enquiries about Nikāḥ ceremony coordination and related guidance.","https://upload.wikimedia.org/wikipedia/commons/6/6e/Islamic_marriage_rite_%28Nikah%29_-_Northern_Nigeria_-_2026_%281%29.jpg"],["Janāzah","Enquiries about Janāzah-related support and arrangements.","https://upload.wikimedia.org/wikipedia/commons/e/e5/Jan%C4%81zah_%E1%B9%A2al%C4%81h_%28Islamic_funeral_prayer%29_03.jpg"],["Graduation","Support for Islamic graduation ceremonies and celebration planning.","https://upload.wikimedia.org/wikipedia/commons/4/4d/Al_Qu%27ran_recitation_at_Quran_graduation.jpg"],["Walīmah","Enquiries about Walīmah planning and event coordination.","https://upload.wikimedia.org/wikipedia/commons/c/ca/Muslim_wedding_Walima_Reception_-South_Asian_Islamic_wedding_-_6693758175.jpg"],["Hadhāqatul Qur'an","Support for Qur'an completion or recitation milestone gatherings.","https://upload.wikimedia.org/wikipedia/commons/4/47/Recitation_of_Quran_by_student.jpg"],["Special Supplication","Submit a request for a special supplication.","https://upload.wikimedia.org/wikipedia/commons/9/90/A_Muslim_worshipper_raises_his_hands_in_sincere_supplication_%28du%E2%80%98a.jpg"],["Islamic Guidance","Request a consultation on an Islamic matter for appropriate follow-up.","https://upload.wikimedia.org/wikipedia/commons/b/b8/Ramadan_lecture_at_An-nur_mosque_at_abuja.jpg"],["Other Service","Tell us about another service or community support need.","https://upload.wikimedia.org/wikipedia/commons/2/2e/A_child_learning_how_write_in_Quran.jpg"]];
const ADMIN_EMAIL="maknazulirfan@gmail.com";
const firebaseConfig={
 apiKey:"AIzaSyDazGRQ4XRD6Wu7nJfflI5A06LGb0CsmeI",
 authDomain:"maknazul-irfan-foundation.firebaseapp.com",
 projectId:"maknazul-irfan-foundation",
 storageBucket:"maknazul-irfan-foundation.firebasestorage.app",
 messagingSenderId:"696673571957",
 appId:"1:696673571957:web:66f8d9e664a977e702d43c",
 measurementId:"G-RBJ51LF01B"
};
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const grid=$("#serviceGrid"), select=$("#serviceSelect");
SERVICES.forEach(([name,desc,imageUrl])=>{
 const card=document.createElement("article");
 card.className="service-card";

 const photo=document.createElement("img");
 photo.className="service-photo";
 photo.src=imageUrl;
 photo.alt=name+" service photograph";
 photo.loading="lazy";
 photo.decoding="async";
 photo.referrerPolicy="no-referrer";
 photo.onerror=()=>{
   photo.classList.add("image-unavailable");
   photo.alt=name+" photograph could not be loaded";
   console.warn("Could not load service photograph:",imageUrl);
 };

 const content=document.createElement("div");
 content.className="service-content";

 const heading=document.createElement("h3");
 heading.textContent=name;

 const description=document.createElement("p");
 description.textContent=desc;

 const button=document.createElement("button");
 button.type="button";
 button.dataset.service=name;
 button.textContent="Enquire about this →";

 content.append(heading,description,button);
 card.append(photo,content);
 grid.append(card);

 const opt=document.createElement("option");
 opt.value=name;
 opt.textContent=name;
 select.append(opt);
});
$("#year").textContent=new Date().getFullYear();
function scrollToEl(sel){document.querySelector(sel)?.scrollIntoView({behavior:"smooth"});if(sel==="#consult")setTimeout(()=>select.focus(),450)}
$$("[data-scroll]").forEach(b=>b.addEventListener("click",()=>scrollToEl(b.dataset.scroll)));
$$("[data-service]").forEach(b=>b.addEventListener("click",()=>{select.value=b.dataset.service;scrollToEl("#consult")}));
$("#menuBtn").addEventListener("click",()=>$("#nav").classList.toggle("open"));
$("#nav").querySelectorAll("a,button").forEach(a=>a.addEventListener("click",()=>$("#nav").classList.remove("open")));
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200)}
const modal=$("#adminModal");
function setAdminMessage(message){$("#adminMsg").textContent=message}
$("#requestForm").addEventListener("submit",async e=>{
 e.preventDefault();const button=e.submitter;button.disabled=true;button.textContent="Sending…";
 try{
  const raw=Object.fromEntries(new FormData(e.target).entries());
  const data={name:raw.name.trim(),phone:raw.phone.trim(),email:raw.email.trim(),service:raw.service,date:raw.date||"",location:raw.location.trim(),details:raw.details.trim(),createdAt:firebase.firestore.FieldValue.serverTimestamp(),status:"New",adminNote:""};
  await db.collection("enquiries").add(data);
  e.target.reset();$("#formMessage").textContent="Thank you. Your enquiry has been securely submitted to the foundation.";toast("Enquiry submitted successfully.");
 }catch(err){console.error(err);$("#formMessage").textContent="We could not submit your enquiry. Please check your internet connection and try again, or contact the foundation on WhatsApp.";toast("Submission failed. Please try again.")}
 finally{button.disabled=false;button.innerHTML='Send enquiry <span>→</span>'}
});
$("#adminOpen").onclick=()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false");$("#adminLogin").hidden=false;$("#adminDash").hidden=true;setAdminMessage("")};
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true")}$("#adminClose").onclick=closeModal;modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});
let unsubscribeEnquiries=null;
$("#adminLoginBtn").onclick=async()=>{
 const email=$("#adminEmail").value.trim().toLowerCase(),password=$("#adminPassword").value;
 if(email!==ADMIN_EMAIL){setAdminMessage("This email address is not authorised for administrator access.");return}
 if(!password){setAdminMessage("Enter your password.");return}
 const btn=$("#adminLoginBtn");btn.disabled=true;setAdminMessage("Signing in…");
 try{await auth.signInWithEmailAndPassword(email,password);}
 catch(err){console.error(err);setAdminMessage(authError(err))}
 finally{btn.disabled=false}
};
$("#resetPasswordBtn").onclick=async()=>{const email=$("#adminEmail").value.trim().toLowerCase();if(email!==ADMIN_EMAIL){setAdminMessage("Use the authorised administrator email address.");return}try{await auth.sendPasswordResetEmail(email);setAdminMessage("Password reset email sent. Check your inbox and spam folder.")}catch(err){setAdminMessage(authError(err))}};
function authError(err){if(err.code==="auth/user-not-found"||err.code==="auth/invalid-credential"||err.code==="auth/wrong-password")return "Sign-in failed. Check your password and confirm that the administrator account has been created in Firebase Authentication.";if(err.code==="auth/too-many-requests")return "Too many attempts. Please wait and try again.";if(err.code==="auth/network-request-failed")return "Network error. Check your internet connection.";return err.message||"Authentication failed."}
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function dateLabel(ts){if(!ts)return "Just received";const d=ts.toDate?ts.toDate():new Date(ts);return d.toLocaleString()}
function renderAdmin(snapshot){const items=snapshot.docs.map(doc=>({id:doc.id,...doc.data()}));$("#totalCount").textContent=items.length;$("#newCount").textContent=items.filter(x=>x.status==="New").length;$("#progressCount").textContent=items.filter(x=>x.status==="In progress").length;const list=$("#enquiryList");list.innerHTML="";if(!items.length){list.innerHTML='<p class="muted">No enquiries have been submitted yet.</p>';return}
 items.forEach(item=>{const el=document.createElement("article");el.className="enquiry";el.innerHTML=`<h4>${safe(item.name)} · ${safe(item.service)}</h4><div class="enquiry-meta">${safe(dateLabel(item.createdAt))} · ${safe(item.phone)} · ${safe(item.location)}</div><p>${safe(item.details)}</p>${item.email?`<p>Email: ${safe(item.email)}</p>`:""}${item.date?`<p>Preferred date: ${safe(item.date)}</p>`:""}<label>Status<select data-status="${safe(item.id)}"><option ${item.status==="New"?"selected":""}>New</option><option ${item.status==="Contacted"?"selected":""}>Contacted</option><option ${item.status==="In progress"?"selected":""}>In progress</option><option ${item.status==="Completed"?"selected":""}>Completed</option></select></label><label>Internal note<textarea rows="2" data-note="${safe(item.id)}">${safe(item.adminNote)}</textarea></label><button class="outline" data-save="${safe(item.id)}">Save update</button>`;list.append(el)});
 list.querySelectorAll("[data-save]").forEach(b=>b.onclick=async()=>{const id=b.dataset.save;const status=list.querySelector(`[data-status="${CSS.escape(id)}"]`).value;const adminNote=list.querySelector(`[data-note="${CSS.escape(id)}"]`).value; b.disabled=true;try{await db.collection("enquiries").doc(id).update({status,adminNote,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});toast("Enquiry updated.")}catch(err){console.error(err);toast("Could not save update.")}finally{b.disabled=false}});
}
function exportRows(){return db.collection("enquiries").orderBy("createdAt","desc").get().then(s=>s.docs.map(d=>({id:d.id,...d.data()})))}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("#backupBtn").onclick=async()=>{try{const rows=await exportRows();download("maknazul-foundation-enquiries-backup.json",JSON.stringify(rows.map(x=>({...x,createdAt:x.createdAt?.toDate?.().toISOString()||null,updatedAt:x.updatedAt?.toDate?.().toISOString()||null})),null,2),"application/json")}catch(e){toast("Backup failed.")}};
$("#exportBtn").onclick=async()=>{try{const rows=await exportRows(),cols=["id","name","phone","email","service","date","location","details","status","adminNote","createdAt"];const csv=[cols.join(","),...rows.map(r=>cols.map(k=>{let v=k==="createdAt"?(r.createdAt?.toDate?.().toISOString()||""):r[k]||"";return '"'+String(v).replace(/"/g,'""')+'"'}).join(","))].join("\n");download("foundation-enquiries.csv",csv,"text/csv;charset=utf-8")}catch(e){toast("CSV export failed.")}};
$("#adminLogout").onclick=async()=>{try{await auth.signOut()}catch(e){console.error(e)}};
let auth,db;
try{if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);auth=firebase.auth();db=firebase.firestore();}
catch(err){console.error("Firebase initialisation failed",err);$("#formMessage").textContent="The enquiry service is temporarily unavailable. Please contact the foundation directly."}
auth?.onAuthStateChanged(async user=>{
 if(user && user.email?.toLowerCase()===ADMIN_EMAIL && user.emailVerified){$("#adminLogin").hidden=true;$("#adminDash").hidden=false;modal.classList.add("open");modal.setAttribute("aria-hidden","false");if(unsubscribeEnquiries)unsubscribeEnquiries();unsubscribeEnquiries=db.collection("enquiries").orderBy("createdAt","desc").onSnapshot(renderAdmin,err=>{console.error(err);toast("Unable to load enquiries. Check Firestore security rules.")})}
 else{if(unsubscribeEnquiries){unsubscribeEnquiries();unsubscribeEnquiries=null}if($("#adminDash"))$("#adminDash").hidden=true;if($("#adminLogin"))$("#adminLogin").hidden=false;if(user && user.email?.toLowerCase()===ADMIN_EMAIL && !user.emailVerified){setAdminMessage("Please verify the administrator email address, then sign in again.");auth.signOut().catch(()=>{})}if($("#adminPassword"))$("#adminPassword").value=""}
});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

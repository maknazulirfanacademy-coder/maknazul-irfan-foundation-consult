const SERVICES=[
["Aqīqah","Support with planning an Aqīqah gathering and related arrangements.","♧"],
["Nikāh","Enquiries about Nikāh ceremony coordination and related guidance.","♡"],
["Janāzah","Enquiries about Janāzah-related support and arrangements.","✦"],
["Graduation","Support for Islamic graduation ceremonies and celebration planning.","✧"],
["Walīmah","Enquiries about Walīmah planning and event coordination.","❋"],
["Hadhāqatul Qur'an","Support for Qur'an completion or recitation milestone gatherings.","۞"],
["Special Supplication","Submit a request for a special supplication.","☾"],
["Islamic Guidance","Request a consultation on an Islamic matter for appropriate follow-up.","☼"],
["Other Service","Tell us about another service or community support need.","＋"]
];
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const grid=$("#serviceGrid"), select=$("#serviceSelect");
SERVICES.forEach(([name,desc,ico])=>{const card=document.createElement("article");card.className="service-card";card.innerHTML=`<div class="service-icon">${ico}</div><h3>${name}</h3><p>${desc}</p><button type="button" data-service="${name}">Enquire about this →</button>`;grid.append(card);const opt=document.createElement("option");opt.value=name;opt.textContent=name;select.append(opt)});
$("#year").textContent=new Date().getFullYear();
function scrollToEl(sel){document.querySelector(sel)?.scrollIntoView({behavior:"smooth"});if(sel==="#consult")setTimeout(()=>select.focus(),450)}
$$("[data-scroll]").forEach(b=>b.addEventListener("click",()=>scrollToEl(b.dataset.scroll)));
$$("[data-service]").forEach(b=>b.addEventListener("click",()=>{select.value=b.dataset.service;scrollToEl("#consult")}));
$("#menuBtn").addEventListener("click",()=>$("#nav").classList.toggle("open"));
$("#nav").querySelectorAll("a,button").forEach(a=>a.addEventListener("click",()=>$("#nav").classList.remove("open")));
const KEY="mirf_enquiries_v1", PINKEY="mirf_admin_pin_v1";
const getItems=()=>JSON.parse(localStorage.getItem(KEY)||"[]");
function saveItems(items){localStorage.setItem(KEY,JSON.stringify(items))}
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200)}
$("#requestForm").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());data.id=crypto.randomUUID?crypto.randomUUID():String(Date.now());data.createdAt=new Date().toISOString();data.status="New";data.adminNote="";const items=getItems();items.unshift(data);saveItems(items);e.target.reset();$("#formMessage").textContent="Thank you. Your enquiry has been saved on this device.";toast("Enquiry saved on this device.");});
const modal=$("#adminModal");$("#adminOpen").onclick=()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false");$("#adminLogin").hidden=false;$("#adminDash").hidden=true};
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true")}$("#adminClose").onclick=closeModal;modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});
$("#adminLoginBtn").onclick=()=>{const pin=$("#adminPin").value;if(!pin){$("#adminMsg").textContent="Enter a PIN.";return}let saved=localStorage.getItem(PINKEY);if(!saved){localStorage.setItem(PINKEY,pin);saved=pin;$("#adminMsg").textContent="PIN created for this browser."}if(pin!==saved){$("#adminMsg").textContent="Incorrect PIN.";return}$("#adminLogin").hidden=true;$("#adminDash").hidden=false;renderAdmin()};
function renderAdmin(){const items=getItems();$("#totalCount").textContent=items.length;$("#newCount").textContent=items.filter(x=>x.status==="New").length;$("#progressCount").textContent=items.filter(x=>x.status==="In progress").length;const list=$("#enquiryList");list.innerHTML="";if(!items.length){list.innerHTML='<p class="muted">No enquiries have been submitted on this device yet.</p>';return}items.forEach(item=>{const el=document.createElement("article");el.className="enquiry";const safe=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));el.innerHTML=`<h4>${safe(item.name)} · ${safe(item.service)}</h4><div class="enquiry-meta">${safe(new Date(item.createdAt).toLocaleString())} · ${safe(item.phone)} · ${safe(item.location)}</div><p>${safe(item.details)}</p><label>Status<select data-status="${safe(item.id)}"><option ${item.status==="New"?"selected":""}>New</option><option ${item.status==="Contacted"?"selected":""}>Contacted</option><option ${item.status==="In progress"?"selected":""}>In progress</option><option ${item.status==="Completed"?"selected":""}>Completed</option></select></label><label>Internal note<textarea rows="2" data-note="${safe(item.id)}">${safe(item.adminNote)}</textarea></label><button class="outline" data-save="${safe(item.id)}">Save update</button>`;list.append(el)});list.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{const items=getItems(),it=items.find(x=>x.id===b.dataset.save);it.status=list.querySelector(`[data-status="${b.dataset.save}"]`).value;it.adminNote=list.querySelector(`[data-note="${b.dataset.save}"]`).value;saveItems(items);renderAdmin();toast("Enquiry updated.")})}
$("#adminLogout").onclick=()=>{$("#adminDash").hidden=true;$("#adminLogin").hidden=false;$("#adminPin").value=""};
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("#backupBtn").onclick=()=>download("maknazul-foundation-enquiries-backup.json",JSON.stringify(getItems(),null,2),"application/json");
$("#exportBtn").onclick=()=>{const rows=getItems(),cols=["name","phone","email","service","date","location","details","status","adminNote","createdAt"];const csv=[cols.join(","),...rows.map(r=>cols.map(k=>'"'+String(r[k]||"").replace(/"/g,'""')+'"').join(","))].join("\n");download("foundation-enquiries.csv",csv,"text/csv")};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
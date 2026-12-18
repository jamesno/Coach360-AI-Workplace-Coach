"use strict";
const $ = id => document.getElementById(id);
const E = window.CoachEngine;
let mode="meeting", profile=null, messages=[], busy=false, liveAvailable=false;
const controls=["role","level","style","goal","context","provider","sampleBtn"];
const selectButtons=[...document.querySelectorAll("[data-mode]")];
function notice(text=""){ $("notice").textContent=text; }
function renderSteps(){
  const stage=profile ? Math.min(E.modes[mode].steps.length-1,1+messages.filter(m=>m.role==="user").length) : 0;
  $("steps").replaceChildren(...E.modes[mode].steps.map((s,i)=>{
    const el=document.createElement("div"); el.className="step"+(i===stage?" current":"");
    const num=document.createElement("span"); num.textContent=i+1; el.append(num,document.createTextNode(s));
    if(i===stage) el.setAttribute("aria-current","step"); return el;
  }));
}
function selectMode(next){
  if(busy || next===mode) return;
  if(profile && !window.confirm("Start a new session? Your current transcript will be cleared.")) return;
  mode=next; clearSession(); const cfg=E.modes[mode];
  $("modeTitle").textContent=cfg.title;$("modeDescription").textContent=cfg.description;
  $("goal").placeholder=cfg.goal;$("goal").value="";$("context").value="";
  selectButtons.forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});
  renderSteps();
}
function welcome(){
  const div=document.createElement("div");div.className="welcome";
  const icon=document.createElement("span");icon.className="welcome-icon";icon.textContent="↗";icon.setAttribute("aria-hidden","true");
  const h=document.createElement("h3");h.textContent="Ready when you are.";
  const p=document.createElement("p");p.textContent="Choose a goal and start your session. Your coach will guide you through practical next steps.";
  div.append(icon,h,p);$("conversation").replaceChildren(div);
}
function render(){
  if(messages.length){
    const nodes=messages.map(m=>{const msg=document.createElement("div");msg.className="message "+m.role;
      const label=document.createElement("div");label.className="message-label";label.textContent=m.role==="user"?"You":"Coach360";
      const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.content;msg.append(label,bubble);return msg;});
    $("conversation").replaceChildren(...nodes);$("conversation").scrollTop=$("conversation").scrollHeight;
  }else{welcome();}
  $("turnCount").textContent=messages.length+" message"+(messages.length===1?"":"s");
  $("sessionLabel").textContent=profile?(profile.provider==="live"?"Live AI session":"Guided demo session"):"Ready when you are";
  $("copyBtn").disabled=!messages.length || busy;$("downloadBtn").disabled=!messages.length || busy;
  $("startBtn").disabled=busy||!!profile; $("reply").disabled=!profile||busy||messages.length>=41; $("sendBtn").disabled=$("reply").disabled;
  $("resetBtn").disabled=busy;
  controls.forEach(id=>$(id).disabled=busy||!!profile); selectButtons.forEach(b=>b.disabled=busy);
  $("quickActions").replaceChildren(...(profile&&!busy&&messages.length<41 ? E.modes[mode].replies.map(t=>{
    const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=t;b.addEventListener("click",()=>send(t));return b;
  }):[]));
  renderSteps();
}
function clearSession(){profile=null;messages=[];busy=false;$("reply").value="";notice();render();}
function getProfile(){
  return {mode,role:$("role").value,level:$("level").value,style:$("style").value,goal:E.trim($("goal").value,600),context:E.trim($("context").value),provider:$("provider").value};
}
async function coach(snapshot,isInitial){
  if(snapshot.provider==="demo")return isInitial?E.initial(snapshot):E.reply(snapshot,messages.slice(0,-1),messages[messages.length-1].content);
  const response=await fetch("/api/coach",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({profile:snapshot,messages})});
  let body;try{body=await response.json();}catch{throw Error("The server returned an invalid response.");}
  if(!response.ok)throw Error(body.error||"Live AI could not respond.");
  if(typeof body.reply!=="string"||!body.reply.trim())throw Error("No response was returned.");
  return body.reply;
}
async function start(event){
  event.preventDefault(); if(busy||profile)return;
  const snapshot=getProfile();if(!snapshot.goal){notice("Enter a coaching objective first.");return;}
  if(snapshot.provider==="live"&&!liveAvailable){notice("Live AI is unavailable. Select guided demo.");return;}
  profile=snapshot;busy=true;notice();render();
  try{const response=await coach(snapshot,true);messages.push({role:"assistant",content:response});}
  catch(error){profile=null;notice(error.message+" You can choose guided demo and try again.");}
  finally{busy=false;render();if(profile)$("reply").focus();}
}
async function send(text){
  const input=E.trim(text);if(!profile||busy||!input||messages.length>=41)return;
  const snapshot=profile;busy=true;notice();messages.push({role:"user",content:input});$("reply").value="";render();
  try { const response=await coach(snapshot,false);messages.push({role:"assistant",content:response}); }
  catch(error){messages.pop();$("reply").value=input;notice(error.message+" Your reply is preserved for retry.");}
  finally{busy=false;render();if(!$("reply").disabled)$("reply").focus();else notice("Session limit reached. Export your transcript or start a new session.");}
}
function transcript(){return ["Coach360 — "+E.modes[mode].title,"Mode: "+(profile.provider==="live"?"Live AI":"Guided template demo"),"Role: "+profile.role,"Objective: "+profile.goal,"",...messages.map(m=>(m.role==="user"?"YOU":"COACH360")+"\n"+m.content+"\n")].join("\n");}
$("setupForm").addEventListener("submit",start);
$("replyForm").addEventListener("submit",e=>{e.preventDefault();send($("reply").value);});
$("reply").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send($("reply").value);}});
selectButtons.forEach(b=>b.addEventListener("click",()=>selectMode(b.dataset.mode)));
$("sampleBtn").addEventListener("click",()=>{$("goal").value=E.modes[mode].goal;$("context").value=E.modes[mode].context;notice("Sample loaded. Edit it as needed.");});
$("resetBtn").addEventListener("click",()=>{if(!profile||window.confirm("Clear the current transcript and start again?"))clearSession();});
$("provider").addEventListener("change",()=>{$("providerHint").textContent=$("provider").value==="live"?"Your session context is sent to the configured AI provider. Usage may incur charges.":"Demo responses use structured templates, not an AI model.";});
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(transcript());notice("Transcript copied.");}catch{notice("Clipboard unavailable. Use Download .txt instead.");}});
$("downloadBtn").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([transcript()],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="coach360-transcript.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice("Transcript export requested.");});
async function checkStatus(){
  if(location.protocol==="file:")return;
  try{const res=await fetch("./api/status",{cache:"no-store"});if(!res.ok)return;const data=await res.json();
    liveAvailable=data.live===true;$("liveOption").disabled=!liveAvailable;
    $("statusText").textContent=liveAvailable?"Live AI available":"Demo ready";
  }catch{/* A static host supports demo only. */}
}
render();checkStatus();

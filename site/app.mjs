import {defaults,presets,expected,valid} from "./model.mjs";
const $=id=>document.getElementById(id);
const form=$("proof-form");
let applied={...defaults},appliedEntries=[];
const fields=["lock","stamp","foil"];
function read(){
  return {lock:$("lock").checked,stamp:$("stamp").checked,
    ink:form.elements.ink.value,stock:$("stock").value,
    code:$("code").value,foil:$("foil").checked};
}
function set(s){
  fields.forEach(k=>$(k).checked=s[k]);
  form.elements.ink.value=s.ink;$("stock").value=s.stock;$("code").value=s.code;
  sync();
}
function show(id,entries){
  const list=$(id);
  list.replaceChildren();
  if(!entries.length){
    const row=document.createElement("li");row.textContent="No successful named controls";
    list.append(row);
  }
  for(const [name,value] of entries){
    const row=document.createElement("li");
    row.textContent=name+" = "+value;
    list.append(row);
  }
}
function actual(){return Array.from(new FormData(form).entries())}
function sync(){
  $("group").disabled=$("lock").checked;
  const s=read(),entries=actual();
  show("draft-entries",entries);
  $("draft-count").textContent=entries.length;
  $("native-state").textContent=$("group").disabled?"Fieldset disabled":"Fieldset enabled";
  $("legend-state").textContent=$("stamp").matches(":disabled")?"Disabled":"Enabled";
  const native=form.checkValidity(),independent=valid(s);
  $("validity").textContent=native?"Valid":"Invalid";
  $("apply").disabled=!native||!independent;
  $("comparison").textContent=JSON.stringify(entries)===JSON.stringify(expected(s))?
    "Native and model agree":"Native/model mismatch";
  $("draft-status").textContent=JSON.stringify(s)===JSON.stringify(applied)?
    "Applied settings":"Draft not applied";
}
function renderApplied(){
  show("applied-entries",appliedEntries);
  $("applied-count").textContent=appliedEntries.length;
}
function apply(){
  if(!form.reportValidity()||!valid(read()))return;
  applied={...read()};appliedEntries=actual();
  renderApplied();sync();
}
form.addEventListener("input",sync);
form.addEventListener("change",sync);
form.addEventListener("submit",e=>{e.preventDefault();apply()});
form.addEventListener("reset",()=>queueMicrotask(sync));
$("apply").addEventListener("click",apply);
$("restore").addEventListener("click",()=>set(applied));
const chosen=new URL(location.href).searchParams.get("study");
if(Object.hasOwn(presets,chosen))applied={...presets[chosen]};
set(applied);appliedEntries=actual();renderApplied();

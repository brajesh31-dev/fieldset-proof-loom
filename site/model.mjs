export const defaults={lock:false,stamp:true,ink:"ink",stock:"paper",code:"A",foil:false};
export const presets={
  open:{...defaults},held:{...defaults,lock:true},
  color:{...defaults,ink:"oxide",stock:"linen",code:"B",foil:true},
  clean:{...defaults,stamp:false,ink:"blue",stock:"card",code:"C"}
};
export function expected(s){
  const entries=[];
  if(s.lock)entries.push(["lock","yes"]);
  if(s.stamp)entries.push(["stamp","yes"]);
  if(!s.lock){
    entries.push(["ink",s.ink],["stock",s.stock],["code",s.code]);
    if(s.foil)entries.push(["foil","yes"]);
  }
  return entries;
}
export function valid(s){
  return s.lock||(["ink","oxide","blue"].includes(s.ink)&&
    ["paper","linen","card"].includes(s.stock)&&/^[A-Z]{1,4}$/.test(s.code));
}

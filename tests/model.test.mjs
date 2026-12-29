import assert from "node:assert/strict";
import test from "node:test";
import {defaults,presets,expected,valid} from "../site/model.mjs";
test("Exhaustive finite named control combinations via independent inclusion table",()=>{
  let cases=0;
  for(const lock of [false,true])for(const stamp of [false,true])
    for(const ink of ["ink","oxide","blue"])for(const stock of ["paper","linen","card"])
      for(const code of ["A","TEST","","a","ABCDE"])for(const foil of [false,true]){
        const s={lock,stamp,ink,stock,code,foil};
        const rows=[
          ["lock","yes",lock],["stamp","yes",stamp],
          ["ink",ink,!lock],["stock",stock,!lock],["code",code,!lock],
          ["foil","yes",!lock&&foil]
        ];
        const oracle=rows.filter(r=>r[2]).map(r=>r.slice(0,2));
        assert.deepEqual(expected(s),oracle);
        assert.equal(valid(s),lock||["A","TEST"].includes(code));
        cases++;
      }
  assert.equal(cases,360);
});
test("Default and actual fieldset rule, invalid label and restore",()=>{
  assert.deepEqual(expected(defaults),[["stamp","yes"],["ink","ink"],
    ["stock","paper"],["code","A"]]);
  assert.deepEqual(expected(presets.held),[["lock","yes"],["stamp","yes"]]);
  assert.equal(valid({...presets.held,code:""}),true);
  assert.equal(valid({...defaults,code:""}),false);
});

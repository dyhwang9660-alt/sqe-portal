const {S,run,ok,snap,diff,open,save,pl,F,yes,md,undo}=require('./h.js');
const type=async(p,k,v)=>{await F(p,k).fill(v);await F(p,k).blur();await p.waitForTimeout(150)};
run({
/* 업체코드가 없는 업체의 줄에서 업체명을 있는 업체로 적었다가 원래대로 되돌려 적고 비고만 고쳐 저장 */
async code(b){const p=await S(b);const a=await snap(p);await open(p,'라온포일','18㎛ 동박');await type(p,'supplier','한빛케미칼');await type(p,'supplier','라온포일');await F(p,'memo').first().fill('비고');await save(p);if(await p.locator('.modal').count()){console.log(await md(p));await yes(p)}const z=await snap(p);diff(a,z,'저장 뒤');ok(z.raw.filter(x=>/^라온포일/.test(x)).every(x=>x.split('|')[4]===''),'라온포일에 한빛케미칼의 업체코드가 적히지 않음')},
});

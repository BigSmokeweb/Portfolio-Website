import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/calculator.ts';

const storage = new Map();
globalThis.localStorage = {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value)};
globalThis.window = {innerWidth:1280, innerHeight:720, matchMedia:()=>({matches:false})};
const {useOS, appNames} = await import('../src/store.ts');
const state = () => useOS.getState();
const reset = () => useOS.setState({windows:[],active:null,nextZ:10});

test('arithmetic honors precedence, unary signs, parentheses and percentages',()=>{
  for(const [expression,answer] of [['2+3*4',14],['(2+3)*4',20],['5--2',7],['-(2+3)',-5],['0.1+0.2',.3],['.5*8',4],['200*10%',20],['50%',.5],['2×3+8÷4',8]])assert.equal(calculate(expression),answer,expression);
});
test('arithmetic rejects incomplete, unsafe and non-finite expressions',()=>{
  for(const expression of ['1/0','2++','alert(1)','globalThis.process.exit()','(2+3','1..2','2(3)','',')2('])assert.throws(()=>calculate(expression),undefined,expression);
});
test('opening apps preserves one window per app and restores minimized apps',()=>{
  reset();state().open('pc');state().open('terminal');state().minimize('terminal');
  assert.equal(state().active,'pc');assert.equal(state().windows.find(w=>w.id==='terminal').minimized,true);
  state().open('terminal');assert.equal(state().windows.length,2);assert.equal(state().active,'terminal');assert.equal(state().windows.find(w=>w.id==='terminal').minimized,false);
  assert.ok(state().windows.find(w=>w.id==='terminal').z>state().windows.find(w=>w.id==='pc').z);
});
test('closing the focused app returns focus to the next visible window',()=>{
  reset();state().open('pc');state().open('notes');state().open('terminal');state().minimize('notes');state().close('terminal');
  assert.equal(state().active,'pc');state().close('pc');assert.equal(state().active,null);
});
test('maximize and restore preserve a window’s original bounds',()=>{
  reset();state().open('explorer');const before={...state().windows[0]};state().maximize('explorer');assert.equal(state().windows[0].maximized,true);state().maximize('explorer');
  for(const key of ['x','y','width','height'])assert.equal(state().windows[0][key],before[key]);assert.equal(state().windows[0].maximized,false);
});
test('every app opens within the visible workspace at desktop, laptop and phone widths',()=>{
  for(const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844]]){
    window.innerWidth=width;window.innerHeight=height;reset();
    for(const app of Object.keys(appNames))state().open(app);
    for(const win of state().windows){assert.ok(win.x>=0&&win.y>=0,win.id);assert.ok(win.x+win.width<=width,`${width}: ${win.id} right edge`);assert.ok(win.y+win.height<=height-90,`${width}: ${win.id} bottom edge`);}
  }
  window.innerWidth=1280;window.innerHeight=720;
});
test('reopening a folder requests navigation even when its stored path is unchanged',()=>{
  reset();state().open('explorer','projects');const first=state().windows[0].navigation;state().open('explorer','projects');assert.equal(state().windows[0].folder,'projects');assert.ok(state().windows[0].navigation>first);assert.equal(state().windows.length,1);
});

test('notification centre retains dismissed toasts and limits session history',()=>{
 const os=state();
 os.dismiss();
 for(let i=0;i<52;i++)os.notify('Title',String(i));
 assert.equal(state().notices.length,50);
 assert.equal(state().notices[0].message,'51');
 assert.equal(new Set(state().notices.map(n=>n.id)).size,50);
 useOS.setState({toast:null});
 assert.equal(state().notices.length,50);
 os.dismiss(state().notices[0].id);
 assert.equal(state().notices.length,49);
 os.dismiss();assert.equal(state().unread,0);assert.equal(state().notices.length,0);
});
test('virtual levels clamp, mute and restore a usable volume',()=>{
 state().setBrightness(-3);assert.equal(state().brightness,20);
 state().setBrightness(150);assert.equal(state().brightness,100);
 state().setSound(true);state().setVolume(0);assert.equal(state().sound,false);
 state().setSound(true);assert.equal(state().volume,50);
 state().setSound(false);state().setVolume(80);assert.equal(state().sound,false);
});
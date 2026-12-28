import test from 'node:test';
import assert from 'node:assert/strict';
import {fitWindow,resizeWindow} from '../src/window-layout.ts';

const original={x:650,y:240,width:940,height:680};
for(const [width,height] of [[320,568],[390,844],[740,360],[760,320],[844,390],[768,1024],[1024,600],[1286,1020],[1366,768],[1920,1080]]) {
  test('window bounds at '+width+'x'+height,()=>{
    const viewport={width,height};
    const fitted=fitWindow(original,viewport);
    for(const box of [fitted,fitWindow({...original,x:-100,y:-10},viewport),
      resizeWindow(fitted,2000,2000,viewport),resizeWindow(fitted,-2000,-2000,viewport)]) {
      assert.ok(box.x>=0 && box.y>=0);
      assert.ok(box.width>0 && box.height>0);
      assert.ok(box.x+box.width<=width-8 && box.y+box.height<=height-78);
      assert.deepEqual(fitWindow(box,viewport),box);
    }
    assert.deepEqual(fitWindow(original,{width:1920,height:1080}),original);
  });
}

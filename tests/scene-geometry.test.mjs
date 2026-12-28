import test from 'node:test';
import assert from 'node:assert/strict';
import { desktopFrame, screenCamera } from '../src/scene-geometry.ts';

const rect={left:310,top:290,width:630,height:330};
const viewport={width:1286,height:1020};

test('scroll starts at the unaltered desk scene',()=>{
  assert.deepEqual(screenCamera(rect,viewport,0),{scale:1,x:0,y:0});
});
test('at full scroll the screen fills and remains centered in the viewport',()=>{
  for(const screen of [rect,{left:400,top:120,width:700,height:390},{left:100,top:150,width:190,height:450}]){
    const camera=screenCamera(screen,viewport,1);
    const left=screen.left*camera.scale+camera.x;
    const top=screen.top*camera.scale+camera.y;
    const width=screen.width*camera.scale;
    const height=screen.height*camera.scale;
    assert.ok(width>=viewport.width-.001);
    assert.ok(height>=viewport.height-.001);
    assert.ok(Math.abs(left+width/2-viewport.width/2)<.001);
    assert.ok(Math.abs(top+height/2-viewport.height/2)<.001);
  }
});
test('camera zoom is monotonic and retraces exactly when scrolling backward',()=>{
  const frames=Array.from({length:101},(_,i)=>screenCamera(rect,viewport,i/100));
  frames.forEach((frame,i)=>{if(i)assert.ok(frame.scale>=frames[i-1].scale);});
  for(let i=100;i>=0;i--)assert.deepEqual(screenCamera(rect,viewport,i/100),frames[i]);
  assert.deepEqual(screenCamera(rect,viewport,-1),frames[0]);
  assert.deepEqual(screenCamera(rect,viewport,2),frames[100]);
});

test('the desktop replaces the title early and fades back on reverse scroll',()=>{
  for(const [progress,opacity] of [[0,0],[.06,.5],[.12,1],[.7,1],[1,1],[.06,.5],[0,0]]) {
    assert.equal(desktopFrame(rect,viewport,progress).opacity,opacity);
  }
});

test('desktop stays within the visible display and meets the interactive desktop at 1:1 scale',()=>{
  for(const [screen,size] of [[rect,viewport],
    [{left:80,top:175,width:230,height:460},{width:390,height:844}],
    [{left:215,top:100,width:594,height:348},{width:1024,height:600}],
    [{left:324,top:42,width:196,height:306},{width:844,height:390}]]) {
    for(let i=0;i<=100;i++){
      const p=i/100;
      const frame=desktopFrame(screen,size,p);
      const camera=screenCamera(screen,size,p);
      const near=(a,b)=>assert.ok(Math.abs(a-b)<.001);
      near(frame.left,Math.max(0,screen.left*camera.scale+camera.x));
      near(frame.top,Math.max(0,screen.top*camera.scale+camera.y));
      near(frame.left+frame.width*frame.scale,Math.min(size.width,(screen.left+screen.width)*camera.scale+camera.x));
      near(frame.top+frame.height*frame.scale,Math.min(size.height,(screen.top+screen.height)*camera.scale+camera.y));
      if(i===100){near(frame.scale,1);near(frame.width,size.width);near(frame.height,size.height);}
    }
  }
});

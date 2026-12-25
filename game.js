const canvas=document.querySelector('#game');
const ctx=canvas.getContext('2d');
const W=canvas.width,H=canvas.height,FLOOR=514,NET_X=W/2,NET_Y=342,NET_TOP=78,NET_BOTTOM=18,NET_HALF=315;
const keys=new Set();
const state={running:false,over:false,homeScore:0,awayScore:0,shake:0,serveWait:0,servePending:false,server:'home',pointText:'',bannerTimer:0,sound:true,mode:'cpu'};
const home={x:480,y:438,r:46,vx:0,vd:0,jumpHeight:0,jumpVelocity:0,face:1,skin:'#e9a17c',shadow:'#864d55',belt:'#ed5e7f',trim:'#ffd36d',hair:'#302b3e',jumping:false,hitCooldown:0};
const away={x:480,y:260,r:34,vx:0,vd:0,jumpHeight:0,jumpVelocity:0,face:-1,skin:'#d48a70',shadow:'#65445a',belt:'#55c4d0',trim:'#ffe08a',hair:'#25364c',jumping:false,hitCooldown:0};
const ball={x:480,depth:438,z:154,vx:0,vd:0,vz:0,r:14,spin:0};
const skyDots=Array.from({length:48},(_,i)=>({x:(i*197+43)%W,y:45+(i*71)%210,s:i%3===0?3:2}));
function courtHalfWidth(depth){const t=Math.max(0,Math.min(1,(depth-238)/(FLOOR-238)));return 232+198*t}
function resetBall(server){state.server=server;state.servePending=true;state.serveWait=server==='away'&&state.mode==='cpu'?42:0;for(const p of [home,away]){p.jumpHeight=0;p.jumpVelocity=0;p.jumping=false;p.hitCooldown=0}const player=server==='home'?home:away;ball.x=player.x;ball.depth=player.y;ball.z=112*(player.r/46)+42*(player.r/46);ball.vx=ball.vd=ball.vz=0;ball.spin=0;const prompt=state.mode==='local'?`${server==='home'?'PLAYER 1':'PLAYER 2'}: PRESS S TO SERVE`:server==='home'?'PRESS S TO SERVE':'RIVAL SERVING...';document.querySelector('#status-text').textContent=prompt;announce(prompt)}
function serveBall(){if(!state.servePending)return;const server=state.server;state.servePending=false;state.serveWait=0;ball.vd=server==='home'?-3.8:3.8;ball.vx=0;ball.vz=2.4;announce('SERVE!');document.querySelector('#status-text').textContent=state.mode==='local'?'LOCAL TWO PLAYER':'MATCH IN PROGRESS'}
function startGame(){state.running=true;state.over=false;state.homeScore=0;state.awayScore=0;document.querySelector('#home-score').textContent='0';document.querySelector('#away-score').textContent='0';document.querySelector('#overlay').classList.add('hidden');resetBall('home')}
function announce(text){const el=document.querySelector('#banner');el.textContent=text;el.classList.add('show');state.bannerTimer=95}
document.querySelector('#start').addEventListener('click',startGame);
document.querySelector('#mode').addEventListener('click',e=>{state.mode=state.mode==='cpu'?'local':'cpu';e.currentTarget.textContent=state.mode==='cpu'?'OPPONENT: CPU':'OPPONENT: LOCAL PLAYER';document.querySelector('#key-hint').innerHTML=state.mode==='cpu'?'<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> MOVE <b>+</b> <kbd>SPACE</kbd> JUMP <b>+</b> <kbd>S</kbd> SERVE':'P1: ARROWS + <kbd>SPACE</kbd> · P2: <kbd>A</kbd><kbd>D</kbd><kbd>Q</kbd><kbd>E</kbd> + <kbd>W</kbd> · <kbd>S</kbd> SERVE';document.querySelector('.away-label').innerHTML=state.mode==='cpu'?'<span>RIVAL</span><span class="badge blue">CPU</span>':'<span>PLAYER 2</span><span class="badge blue">P2</span>'});
document.querySelector('#sound').addEventListener('click',e=>{state.sound=!state.sound;e.currentTarget.innerHTML=state.sound?'♪ <span>SOUND ON</span>':'♪ <span>SOUND OFF</span>'});
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyS'&&state.running&&state.servePending&&(state.mode==='local'||state.server==='home'))serveBall();if(e.code==='Enter'&&state.over)startGame()});
window.addEventListener('keyup',e=>keys.delete(e.code));
function drawSky(){let g=ctx.createLinearGradient(0,0,0,FLOOR);g.addColorStop(0,'#72cbd4');g.addColorStop(1,'#c0eed4');ctx.fillStyle=g;ctx.fillRect(0,0,W,FLOOR);ctx.fillStyle='#f9d77d';ctx.beginPath();ctx.arc(480,166,57,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0ae';ctx.beginPath();ctx.arc(480,166,47,0,Math.PI*2);ctx.fill();for(const d of skyDots){ctx.fillStyle=d.s===3?'#f9e8ab':'#ffffff8c';ctx.fillRect(d.x,d.y,d.s,d.s)}
  // Distant rounded hills
  ctx.fillStyle='#82c8ac';for(let i=0;i<8;i++){let x=i*140-30;ctx.beginPath();ctx.ellipse(x,405,118,94,0,Math.PI,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#68b89d';for(let i=0;i<7;i++){let x=i*160+26;ctx.beginPath();ctx.ellipse(x,435,130,68,0,Math.PI,Math.PI*2);ctx.fill()}
  // tiny banners
  for(let i=0;i<7;i++){const x=45+i*145;ctx.fillStyle='#78608d';ctx.fillRect(x,299,3,85);ctx.fillStyle=i%2?'#f17c91':'#f6c85b';ctx.beginPath();ctx.moveTo(x+3,301);ctx.lineTo(x+37,310);ctx.lineTo(x+3,322);ctx.fill()}
}
function drawGround(){
  ctx.fillStyle='#83c5a2';ctx.fillRect(0,235,W,H-235);
  const court=ctx.createLinearGradient(0,250,0,H);court.addColorStop(0,'#f0c581');court.addColorStop(1,'#d99b59');
  ctx.beginPath();ctx.moveTo(258,246);ctx.lineTo(702,246);ctx.lineTo(W-12,H-18);ctx.lineTo(12,H-18);ctx.closePath();ctx.fillStyle=court;ctx.fill();
  ctx.save();ctx.beginPath();ctx.moveTo(258,246);ctx.lineTo(702,246);ctx.lineTo(W-12,H-18);ctx.lineTo(12,H-18);ctx.closePath();ctx.clip();
  for(let y=263;y<H;y+=24){ctx.fillStyle=y%48?'#fff1cf20':'#8d56341b';ctx.fillRect(0,y,W,2)}
  for(let i=0;i<95;i++){const x=(i*83+19)%W,y=260+(i*47)%(H-260);ctx.fillStyle=i%2?'#fff5d52e':'#8e57341e';ctx.fillRect(x,y,2,2)}ctx.restore();
  ctx.strokeStyle='#fff1ce';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(258,246);ctx.lineTo(702,246);ctx.moveTo(258,246);ctx.lineTo(12,H-18);ctx.moveTo(702,246);ctx.lineTo(W-12,H-18);ctx.moveTo(12,H-18);ctx.lineTo(W-12,H-18);ctx.stroke();
  ctx.strokeStyle='#ffe8b2aa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(200,NET_Y+78);ctx.lineTo(760,NET_Y+78);ctx.moveTo(90,H-94);ctx.lineTo(W-90,H-94);ctx.stroke();
}
function drawNet(){
  const left=NET_X-NET_HALF,right=NET_X+NET_HALF,top=NET_Y-NET_TOP,bottom=NET_Y-NET_BOTTOM;
  ctx.fillStyle='#4a3549';ctx.fillRect(left-5,top-10,NET_HALF*2+10,bottom-top+20);
  ctx.fillStyle='#f3e7cf';ctx.beginPath();ctx.moveTo(left,top+4);ctx.quadraticCurveTo(NET_X,top+12,right,top+4);ctx.lineTo(right,bottom-4);ctx.quadraticCurveTo(NET_X,bottom+3,left,bottom-4);ctx.closePath();ctx.fill();
  ctx.save();ctx.beginPath();ctx.moveTo(left+2,top+8);ctx.quadraticCurveTo(NET_X,top+15,right-2,top+8);ctx.lineTo(right-2,bottom-8);ctx.quadraticCurveTo(NET_X,bottom,left+2,bottom-8);ctx.closePath();ctx.clip();
  ctx.strokeStyle='#796779';ctx.lineWidth=1.4;for(let x=left-90;x<right+90;x+=13){ctx.beginPath();ctx.moveTo(x,top+6);ctx.lineTo(x+NET_TOP-NET_BOTTOM,bottom-6);ctx.moveTo(x,top+6);ctx.lineTo(x-(NET_TOP-NET_BOTTOM),bottom-6);ctx.stroke()}
  ctx.strokeStyle='#fff8e8';ctx.lineWidth=1;for(let y=top+10;y<bottom-6;y+=11){ctx.beginPath();ctx.moveTo(left,y);ctx.quadraticCurveTo(NET_X,y+5,right,y);ctx.stroke()}ctx.restore();
  ctx.strokeStyle='#fff1ca';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(left-2,top+4);ctx.quadraticCurveTo(NET_X,top+12,right+2,top+4);ctx.moveTo(left,bottom-4);ctx.quadraticCurveTo(NET_X,bottom+3,right,bottom-4);ctx.stroke();
  for(const x of [left-5,right]){ctx.fillStyle='#5b3e53';ctx.fillRect(x,top-12,7,NET_Y-top+16);for(let y=top+4;y<NET_Y;y+=20){ctx.fillStyle='#f17a8c';ctx.fillRect(x,y,7,5)}}
  ctx.fillStyle='#f6c85b';ctx.fillRect(left-8,top-15,NET_HALF*2+16,4);ctx.fillStyle='#5b3e53';ctx.beginPath();ctx.ellipse(left-1,NET_Y+2,12,4,0,0,Math.PI*2);ctx.ellipse(right+1,NET_Y+2,12,4,0,0,Math.PI*2);ctx.fill();
}
function drawSumo(p,far=false){
  const phase=performance.now()/145+(far?1.3:0),bob=p.jumping?0:Math.sin(phase)*1.3;
  const scale=p.r/46,grounded=!p.jumping,tilt=Math.max(-.08,Math.min(.08,p.vx*.018));
  ctx.save();
  ctx.fillStyle='#4a35404d';ctx.beginPath();ctx.ellipse(p.x,p.y+3,p.r*.92*(1-p.jumpHeight*.0015),7*(1-p.jumpHeight*.001),0,0,Math.PI*2);ctx.fill();
  ctx.translate(p.x,p.y-p.jumpHeight+bob);ctx.rotate(tilt);ctx.scale(scale,scale);
  const outline=p.shadow,skin=ctx.createLinearGradient(-54,-126,52,-6);skin.addColorStop(0,'#ffd0a0');skin.addColorStop(.42,p.skin);skin.addColorStop(1,'#bd6c65');
  const stroke=(width=3)=>{ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=outline;ctx.stroke()};
  const path=(points,fill,weight=3)=>{ctx.beginPath();points(ctx);ctx.fillStyle=fill;ctx.fill();stroke(weight)};

  // Huge bent legs and planted feet give each wrestler a low, sturdy stance.
  path(c=>{c.moveTo(-20,-40);c.bezierCurveTo(-43,-42,-58,-29,-58,-15);c.bezierCurveTo(-58,-5,-47,0,-33,-1);c.bezierCurveTo(-19,-2,-14,-17,-10,-29);c.closePath()},skin);
  path(c=>{c.moveTo(20,-40);c.bezierCurveTo(43,-42,58,-29,58,-15);c.bezierCurveTo(58,-5,47,0,33,-1);c.bezierCurveTo(19,-2,14,-17,10,-29);c.closePath()},skin);
  ctx.fillStyle='#6e4050';ctx.beginPath();ctx.ellipse(-43,-3,18,7,-.08,0,Math.PI*2);ctx.ellipse(43,-3,18,7,.08,0,Math.PI*2);ctx.fill();stroke(2);
  ctx.strokeStyle='#f8c49a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-51,-5);ctx.lineTo(-59,-8);ctx.moveTo(-46,-4);ctx.lineTo(-54,-1);ctx.moveTo(51,-5);ctx.lineTo(59,-8);ctx.moveTo(46,-4);ctx.lineTo(54,-1);ctx.stroke();

  // Arms rest forward while grounded and pop up for a jump.
  const armLift=p.jumping?17:0;
  for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(side*38,-91);ctx.bezierCurveTo(side*57,-86,side*65,-65,side*(58-armLift*.16),-48-armLift);ctx.bezierCurveTo(side*54,-39-armLift,side*43,-44-armLift,side*44,-54);ctx.lineTo(side*31,-72);ctx.closePath();ctx.fillStyle=skin;ctx.fill();stroke(3);
    ctx.strokeStyle=p.trim;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(side*52,-58-armLift);ctx.lineTo(side*60,-61-armLift);ctx.stroke();
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(side*(58-armLift*.16),-47-armLift,7,0,Math.PI*2);ctx.fill();stroke(2.4);
    ctx.fillStyle='#fff0d0';ctx.beginPath();ctx.arc(side*(58-armLift*.16)+2,-49-armLift,1.5,0,Math.PI*2);ctx.fill();
  }

  // Broad chest and belly, with warm highlights and a little belly button.
  path(c=>{c.moveTo(-33,-102);c.bezierCurveTo(-52,-100,-62,-85,-59,-65);c.bezierCurveTo(-57,-45,-47,-32,-34,-26);c.bezierCurveTo(-18,-18,18,-18,34,-26);c.bezierCurveTo(47,-32,57,-45,59,-65);c.bezierCurveTo(62,-85,52,-100,33,-102);c.bezierCurveTo(17,-109,-17,-109,-33,-102);c.closePath()},skin,4);
  ctx.strokeStyle='#ffe0b2';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-35,-86);ctx.quadraticCurveTo(-16,-97,0,-89);ctx.moveTo(5,-89);ctx.quadraticCurveTo(21,-97,36,-86);ctx.stroke();
  ctx.strokeStyle='#9b5b5c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-22,-68);ctx.quadraticCurveTo(0,-62,22,-68);ctx.stroke();
  ctx.fillStyle='#98565a';ctx.beginPath();ctx.ellipse(0,-48,2.4,3.2,0,0,Math.PI*2);ctx.fill();

  // Signature striped mawashi, knot and team badge.
  ctx.fillStyle=p.belt;ctx.beginPath();ctx.moveTo(-45,-39);ctx.quadraticCurveTo(0,-31,45,-39);ctx.lineTo(42,-27);ctx.quadraticCurveTo(0,-19,-42,-27);ctx.closePath();ctx.fill();stroke(3);
  ctx.strokeStyle=p.trim;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-37,-34);ctx.quadraticCurveTo(0,-27,37,-34);ctx.stroke();
  ctx.fillStyle=p.trim;ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(9,-20);ctx.lineTo(0,-12);ctx.lineTo(-9,-20);ctx.closePath();ctx.fill();stroke(2);
  ctx.fillStyle='#fff0d0';ctx.beginPath();ctx.arc(0,-20,2.4,0,Math.PI*2);ctx.fill();

  // Rounded head, expressive brows, bright eyes, cheeks and a confident grin.
  ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(0,-112,31,30,0,0,Math.PI*2);ctx.fill();stroke(3.5);
  ctx.fillStyle=skin;for(const side of [-1,1]){ctx.beginPath();ctx.arc(side*29,-110,7,0,Math.PI*2);ctx.fill();stroke(2)}
  ctx.fillStyle=p.hair;ctx.beginPath();ctx.moveTo(-30,-115);ctx.quadraticCurveTo(-39,-136,-22,-141);ctx.quadraticCurveTo(-7,-151,5,-140);ctx.quadraticCurveTo(25,-148,32,-129);ctx.quadraticCurveTo(36,-119,27,-110);ctx.lineTo(22,-124);ctx.quadraticCurveTo(0,-133,-22,-121);ctx.lineTo(-25,-108);ctx.closePath();ctx.fill();
  ctx.fillStyle='#546176';ctx.fillRect(-18,-140,31,4);ctx.fillStyle='#748399';ctx.fillRect(-13,-137,3,3);ctx.fillRect(-4,-137,3,3);ctx.fillRect(5,-137,3,3);
  ctx.fillStyle=p.hair;ctx.beginPath();ctx.ellipse(1,-151,12,8,-.08,0,Math.PI*2);ctx.fill();stroke(2);ctx.strokeStyle='#69758b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-154);ctx.lineTo(-6,-148);ctx.moveTo(0,-157);ctx.lineTo(0,-149);ctx.moveTo(7,-154);ctx.lineTo(6,-148);ctx.stroke();
  const eyeY=-115;for(const side of [-1,1]){const ex=side*11;ctx.fillStyle='#fff4df';ctx.beginPath();ctx.ellipse(ex,eyeY,6.5,4.8,-side*.1,0,Math.PI*2);ctx.fill();stroke(1.5);ctx.fillStyle='#35273b';ctx.beginPath();ctx.arc(ex+p.face*2,eyeY,2.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex+p.face*2+1,eyeY-1,1,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle=p.hair;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-18,-124);ctx.lineTo(-5,-120);ctx.moveTo(5,-120);ctx.lineTo(19,-125);ctx.stroke();
  ctx.fillStyle='#b86663';ctx.beginPath();ctx.ellipse(-20,-104,5,3,0,0,Math.PI*2);ctx.ellipse(20,-104,5,3,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#cc8069';ctx.beginPath();ctx.moveTo(0,-114);ctx.quadraticCurveTo(p.face*5,-104,p.face*1,-101);ctx.quadraticCurveTo(-2,-99,-5,-102);ctx.fill();
  ctx.strokeStyle='#633d50';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-9,-96);ctx.quadraticCurveTo(0,-91,10,-97);ctx.stroke();
  ctx.fillStyle=p.trim;ctx.beginPath();ctx.arc(-22,-128,3,0,Math.PI*2);ctx.fill();

  // Small wrist wraps echo each team color and finish the silhouette.
  ctx.strokeStyle=p.trim;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-58,-53-armLift);ctx.lineTo(-53,-51-armLift);ctx.moveTo(58,-53-armLift);ctx.lineTo(53,-51-armLift);ctx.stroke();
  ctx.restore();
}
function drawBall(){const perspective=.72+.28*Math.max(0,Math.min(1,(ball.depth-238)/(FLOOR-238))),groundScale=Math.max(.35,1-ball.z*.0015);ctx.fillStyle='#4a35404d';ctx.beginPath();ctx.ellipse(ball.x,ball.depth+2,ball.r*1.1*perspective*groundScale,5*groundScale,0,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(ball.x,ball.depth-ball.z);ctx.scale(perspective,perspective);ctx.rotate(ball.spin);ctx.fillStyle='#fff1bf';ctx.beginPath();ctx.arc(0,0,ball.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8c5d73';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#f2788a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,ball.r*.72,-1.1,.6);ctx.stroke();ctx.beginPath();ctx.arc(0,0,ball.r*.72,2.05,3.75);ctx.stroke();ctx.restore()}
function jump(p){if(p.jumpHeight<=0){p.jumpVelocity=10;p.jumpHeight=1;p.jumping=true}}
function updateJump(p){if(p.jumpHeight>0){p.jumpHeight+=p.jumpVelocity;p.jumpVelocity-=.48;if(p.jumpHeight<=0){p.jumpHeight=0;p.jumpVelocity=0;p.jumping=false}}}
function update(){
  if(state.running&&!state.over){
    const homeX=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),homeD=(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);
    home.vx=homeX*4.2;home.vd=homeD*3.2;home.x=Math.max(NET_X-courtHalfWidth(home.y)+home.r,Math.min(NET_X+courtHalfWidth(home.y)-home.r,home.x+home.vx));home.y=Math.max(NET_Y+34,Math.min(FLOOR-25,home.y+home.vd));if(keys.has('Space')&&!home.jumping)jump(home);updateJump(home);
    if(state.mode==='local'){
      const awayX=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),awayD=(keys.has('KeyE')?1:0)-(keys.has('KeyQ')?1:0);
      away.vx=awayX*3.7;away.vd=awayD*2.8;away.x=Math.max(NET_X-courtHalfWidth(away.y)+away.r,Math.min(NET_X+courtHalfWidth(away.y)-away.r,away.x+away.vx));away.y=Math.max(225,Math.min(NET_Y-34,away.y+away.vd));if(keys.has('KeyW')&&!away.jumping)jump(away);
    }else if(!state.servePending){
      const targetY=ball.depth<NET_Y?Math.max(226,Math.min(NET_Y-38,ball.depth)):262,targetX=ball.depth<NET_Y?ball.x:NET_X;
      away.vx=Math.max(-3.1,Math.min(3.1,(targetX-away.x)*.075));away.vd=Math.max(-2.8,Math.min(2.8,(targetY-away.y)*.075));
      away.x=Math.max(NET_X-courtHalfWidth(away.y)+away.r,Math.min(NET_X+courtHalfWidth(away.y)-away.r,away.x+away.vx));away.y=Math.max(225,Math.min(NET_Y-34,away.y+away.vd));
      const headHeight=112*(away.r/46)+away.jumpHeight;
      if(ball.vz<0&&ball.depth<NET_Y&&Math.hypot(ball.x-away.x,ball.depth-away.y,ball.z-headHeight)<82&&!away.jumping)jump(away);
    }else{away.vx=0;away.vd=0}
    updateJump(away);

    if(state.servePending){
      const server=state.server==='home'?home:away,scale=server.r/46;ball.x=server.x;ball.depth=server.y;ball.z=154*scale+server.jumpHeight;
      if(state.mode==='cpu'&&state.server==='away'&&--state.serveWait<=0)serveBall();
    }else{
      const previousDepth=ball.depth;ball.x+=ball.vx;ball.depth+=ball.vd;ball.z+=ball.vz;ball.vz-=.32;ball.spin+=ball.vd*.022+ball.vx*.016;
      const half=courtHalfWidth(ball.depth);if(ball.x<NET_X-half+ball.r){ball.x=NET_X-half+ball.r;ball.vx=Math.abs(ball.vx)*.75}if(ball.x>NET_X+half-ball.r){ball.x=NET_X+half-ball.r;ball.vx=-Math.abs(ball.vx)*.75}
      ball.depth=Math.max(226,Math.min(FLOOR-10,ball.depth));

      // A ball that meets the hanging mesh is sent back to the side it came from.
      const crossed=(previousDepth>NET_Y&&ball.depth<=NET_Y)||(previousDepth<NET_Y&&ball.depth>=NET_Y);
      const insidePosts=ball.x>=NET_X-NET_HALF-ball.r&&ball.x<=NET_X+NET_HALF+ball.r;
      const touchesMesh=ball.z+ball.r>NET_BOTTOM&&ball.z-ball.r<NET_TOP;
      if(crossed&&insidePosts&&touchesMesh){if(previousDepth>NET_Y){ball.depth=NET_Y+ball.r;ball.vd=Math.abs(ball.vd)*.72}else{ball.depth=NET_Y-ball.r;ball.vd=-Math.abs(ball.vd)*.72}ball.vz=Math.max(ball.vz,.5)}

      // Head contact uses the drawn head's 3D position, not the wrestler's belly.
      for(const [p,side] of [[home,'home'],[away,'away']]){
        if(p.hitCooldown>0)p.hitCooldown--;
        const scale=p.r/46,headHeight=112*scale+p.jumpHeight,dx=ball.x-p.x,dd=ball.depth-p.y,dz=ball.z-headHeight,reach=31*scale+ball.r;
        const onSide=side==='home'?ball.depth>NET_Y:ball.depth<NET_Y;
        if(onSide&&ball.vz<0&&dx*dx+dd*dd+dz*dz<reach*reach&&p.hitCooldown===0){
          const offset=Math.max(-1,Math.min(1,dx/reach));ball.vx=offset*2.2+p.vx*.2;ball.vd=side==='home'?-3.8:3.8;ball.vz=5.8;ball.z=headHeight+reach*.65;ball.depth=p.y+(side==='home'?-2:2);p.hitCooldown=14;
        }
      }

      if(ball.z<=ball.r&&ball.vz<0){
        ball.z=ball.r;const winner=ball.depth>NET_Y?'away':'home';
        if(winner==='home'){state.homeScore++;document.querySelector('#home-score').textContent=state.homeScore;announce('POINT!')}
        else{state.awayScore++;document.querySelector('#away-score').textContent=state.awayScore;announce('RIVAL SCORES')}
        if(state.homeScore>=5||state.awayScore>=5){state.over=true;state.running=false;state.servePending=false;setTimeout(()=>{document.querySelector('#overlay').classList.remove('hidden');document.querySelector('.eyebrow').textContent=state.homeScore>=5?'CHAMPION OF THE COURT':'A VALIANT BELLY';document.querySelector('.intro-card h1').innerHTML=state.homeScore>=5?'YOU<br /><em>WIN!</em>':'GOOD<br /><em>TRY!</em>';document.querySelector('.intro-copy').textContent=`FINAL SCORE  ${state.homeScore} — ${state.awayScore}`;document.querySelector('#start').innerHTML='RUN IT BACK <span>▶</span>';document.querySelector('#status-text').textContent='MATCH COMPLETE'},900)}else resetBall(winner);
      }
    }
  }
  if(state.bannerTimer>0){state.bannerTimer--;if(!state.bannerTimer)document.querySelector('#banner').classList.remove('show')}
}
let previousFrame=0,frameDebt=0;
const STEP_MS=1000/60;
function render(now=performance.now()){if(!previousFrame)previousFrame=now;frameDebt=Math.min(frameDebt+now-previousFrame,STEP_MS*5);previousFrame=now;while(frameDebt>=STEP_MS){update();frameDebt-=STEP_MS}ctx.save();if(state.shake>0){ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);state.shake*=.82}drawSky();drawGround();drawSumo(away,true);drawNet();drawSumo(home);drawBall();ctx.restore();requestAnimationFrame(render)}requestAnimationFrame(render);

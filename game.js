const canvas=document.querySelector('#game');
const ctx=canvas.getContext('2d');
const W=canvas.width,H=canvas.height,FLOOR=472,NET_X=W/2,NET_TOP=332,NET_BOTTOM=410,NET_HALF=38;
const keys=new Set();
const state={running:false,over:false,homeScore:0,awayScore:0,shake:0,serveWait:0,servePending:false,server:'home',pointText:'',bannerTimer:0,sound:true,mode:'cpu'};
const home={x:258,y:FLOOR,r:46,vx:0,vy:0,face:1,skin:'#e9a17c',shadow:'#864d55',belt:'#ed5e7f',trim:'#ffd36d',hair:'#302b3e',jumping:false,hitCooldown:0};
const away={x:702,y:FLOOR,r:38,vx:0,vy:0,face:-1,skin:'#d48a70',shadow:'#65445a',belt:'#55c4d0',trim:'#ffe08a',hair:'#25364c',jumping:false,hitCooldown:0};
const ball={x:480,y:310,vx:3.2,vy:-2.3,r:16,spin:0};
const skyDots=Array.from({length:48},(_,i)=>({x:(i*197+43)%W,y:45+(i*71)%210,s:i%3===0?3:2}));
function resetBall(server){state.server=server;state.servePending=true;state.serveWait=server==='away'&&state.mode==='cpu'?42:0;home.y=away.y=FLOOR;home.vy=away.vy=0;home.jumping=away.jumping=false;home.hitCooldown=away.hitCooldown=0;const player=server==='home'?home:away;const direction=server==='home'?1:-1;ball.x=server==='home'?Math.min(player.x,NET_X-NET_HALF-ball.r-8):Math.max(player.x,NET_X+NET_HALF+ball.r+8);ball.y=player.y-player.r*3.35;ball.vx=ball.vy=0;ball.spin=0;const prompt=state.mode==='local'?`${server==='home'?'PLAYER 1':'PLAYER 2'}: PRESS S TO SERVE`:server==='home'?'PRESS S TO SERVE':'RIVAL SERVING...';document.querySelector('#status-text').textContent=prompt;announce(prompt)}
function serveBall(){if(!state.servePending)return;const server=state.server;state.servePending=false;state.serveWait=0;const direction=server==='home'?1:-1;ball.vx=direction*4.25;ball.vy=-9;announce('SERVE!');document.querySelector('#status-text').textContent=state.mode==='local'?'LOCAL TWO PLAYER':'MATCH IN PROGRESS'}
function startGame(){state.running=true;state.over=false;state.homeScore=0;state.awayScore=0;document.querySelector('#home-score').textContent='0';document.querySelector('#away-score').textContent='0';document.querySelector('#overlay').classList.add('hidden');resetBall('home')}
function announce(text){const el=document.querySelector('#banner');el.textContent=text;el.classList.add('show');state.bannerTimer=95}
document.querySelector('#start').addEventListener('click',startGame);
document.querySelector('#mode').addEventListener('click',e=>{state.mode=state.mode==='cpu'?'local':'cpu';e.currentTarget.textContent=state.mode==='cpu'?'OPPONENT: CPU':'OPPONENT: LOCAL PLAYER';document.querySelector('#key-hint').innerHTML=state.mode==='cpu'?'<kbd>←</kbd><kbd>→</kbd> MOVE <b>+</b> <kbd>SPACE</kbd> JUMP <b>+</b> <kbd>S</kbd> SERVE':'P1: <kbd>←</kbd><kbd>→</kbd> + <kbd>SPACE</kbd> · P2: <kbd>A</kbd><kbd>D</kbd> + <kbd>W</kbd> · <kbd>S</kbd> SERVE';document.querySelector('.away-label').innerHTML=state.mode==='cpu'?'<span>RIVAL</span><span class="badge blue">CPU</span>':'<span>PLAYER 2</span><span class="badge blue">P2</span>'});
document.querySelector('#sound').addEventListener('click',e=>{state.sound=!state.sound;e.currentTarget.innerHTML=state.sound?'♪ <span>SOUND ON</span>':'♪ <span>SOUND OFF</span>'});
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyS'&&state.running&&state.servePending&&(state.mode==='local'||state.server==='home'))serveBall();if(e.code==='Enter'&&state.over)startGame()});
window.addEventListener('keyup',e=>keys.delete(e.code));
function drawSky(){let g=ctx.createLinearGradient(0,0,0,FLOOR);g.addColorStop(0,'#72cbd4');g.addColorStop(1,'#c0eed4');ctx.fillStyle=g;ctx.fillRect(0,0,W,FLOOR);ctx.fillStyle='#f9d77d';ctx.beginPath();ctx.arc(480,166,57,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0ae';ctx.beginPath();ctx.arc(480,166,47,0,Math.PI*2);ctx.fill();for(const d of skyDots){ctx.fillStyle=d.s===3?'#f9e8ab':'#ffffff8c';ctx.fillRect(d.x,d.y,d.s,d.s)}
  // Distant rounded hills
  ctx.fillStyle='#82c8ac';for(let i=0;i<8;i++){let x=i*140-30;ctx.beginPath();ctx.ellipse(x,405,118,94,0,Math.PI,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#68b89d';for(let i=0;i<7;i++){let x=i*160+26;ctx.beginPath();ctx.ellipse(x,435,130,68,0,Math.PI,Math.PI*2);ctx.fill()}
  // tiny banners
  for(let i=0;i<7;i++){const x=45+i*145;ctx.fillStyle='#78608d';ctx.fillRect(x,299,3,85);ctx.fillStyle=i%2?'#f17c91':'#f6c85b';ctx.beginPath();ctx.moveTo(x+3,301);ctx.lineTo(x+37,310);ctx.lineTo(x+3,322);ctx.fill()}
}
function drawGround(){ctx.fillStyle='#e8b66e';ctx.fillRect(0,FLOOR,W,H-FLOOR);ctx.fillStyle='#f4ce8b';ctx.fillRect(0,FLOOR,W,13);ctx.fillStyle='#d39b59';ctx.fillRect(0,FLOOR+13,W,4);for(let y=492;y<H;y+=20){ctx.fillStyle=y%40?'#dfaa65':'#e3b16d';ctx.fillRect(0,y,W,1)}for(let x=0;x<W;x+=30){ctx.fillStyle='#fff1c522';ctx.fillRect(x+(x%60?10:0),487+(x%3)*7,12,2)}
  // Court lines
  ctx.strokeStyle='#fff4d799';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(28,FLOOR);ctx.lineTo(28,H-18);ctx.moveTo(W-28,FLOOR);ctx.lineTo(W-28,H-18);ctx.moveTo(28,H-18);ctx.lineTo(W-28,H-18);ctx.stroke();
  // The mesh hangs between two full-height posts, leaving a visible gap to the court.
  const netLeft=NET_X-NET_HALF,netRight=NET_X+NET_HALF;
  ctx.fillStyle='#49344d';ctx.fillRect(netLeft-4,NET_TOP-10,NET_HALF*2+8,NET_BOTTOM-NET_TOP+20);
  ctx.fillStyle='#f1e5cb';ctx.beginPath();ctx.moveTo(netLeft,NET_TOP+5);ctx.quadraticCurveTo(NET_X,NET_TOP+12,netRight,NET_TOP+5);ctx.lineTo(netRight,NET_BOTTOM-5);ctx.quadraticCurveTo(NET_X,NET_BOTTOM+2,netLeft,NET_BOTTOM-5);ctx.closePath();ctx.fill();
  ctx.save();ctx.beginPath();ctx.moveTo(netLeft+2,NET_TOP+10);ctx.quadraticCurveTo(NET_X,NET_TOP+16,netRight-2,NET_TOP+10);ctx.lineTo(netRight-2,NET_BOTTOM-10);ctx.quadraticCurveTo(NET_X,NET_BOTTOM-3,netLeft+2,NET_BOTTOM-10);ctx.closePath();ctx.clip();
  ctx.strokeStyle='#78677a';ctx.lineWidth=1.25;for(let x=netLeft-90;x<netRight+90;x+=11){ctx.beginPath();ctx.moveTo(x,NET_TOP+8);ctx.lineTo(x+78,NET_BOTTOM-8);ctx.moveTo(x,NET_TOP+8);ctx.lineTo(x-78,NET_BOTTOM-8);ctx.stroke()}
  ctx.strokeStyle='#fff8e8';ctx.lineWidth=1;for(let y=NET_TOP+12;y<NET_BOTTOM-8;y+=11){ctx.beginPath();ctx.moveTo(netLeft, y);ctx.quadraticCurveTo(NET_X,y+5,netRight,y);ctx.stroke()}ctx.restore();
  ctx.strokeStyle='#fff1ca';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(netLeft-2,NET_TOP+4);ctx.quadraticCurveTo(NET_X,NET_TOP+11,netRight+2,NET_TOP+4);ctx.moveTo(netLeft,NET_BOTTOM-5);ctx.quadraticCurveTo(NET_X,NET_BOTTOM+2,netRight,NET_BOTTOM-5);ctx.stroke();
  for(const x of [netLeft-4,netRight]){ctx.fillStyle='#5b3e53';ctx.fillRect(x,NET_TOP-10,5,FLOOR-NET_TOP+10);for(let y=NET_TOP+4;y<FLOOR;y+=22){ctx.fillStyle='#f17a8c';ctx.fillRect(x,y,5,5)}}
  ctx.fillStyle='#f6c85b';ctx.fillRect(netLeft-7,NET_TOP-13,NET_HALF*2+14,4);ctx.fillStyle='#56415b';ctx.fillRect(netLeft-9,FLOOR-3,9,5);ctx.fillRect(netRight,FLOOR-3,9,5);
}
function drawSumo(p,far=false){
  const phase=performance.now()/145+(far?1.3:0),bob=p.jumping?0:Math.sin(phase)*1.3;
  const scale=p.r/46,grounded=!p.jumping,tilt=Math.max(-.08,Math.min(.08,p.vx*.018));
  ctx.save();
  ctx.fillStyle='#4a35404d';ctx.beginPath();ctx.ellipse(p.x,FLOOR+3,p.r*.92,9,0,0,Math.PI*2);ctx.fill();
  ctx.translate(p.x,p.y+bob);ctx.rotate(tilt);ctx.scale(scale,scale);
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
function drawBall(){ctx.save();ctx.translate(ball.x,ball.y);ctx.rotate(ball.spin);ctx.fillStyle='#fff1bf';ctx.beginPath();ctx.arc(0,0,ball.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8c5d73';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#f2788a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,ball.r*.72,-1.1,.6);ctx.stroke();ctx.beginPath();ctx.arc(0,0,ball.r*.72,2.05,3.75);ctx.stroke();ctx.restore()}
function update(){
  if(state.running&&!state.over){
    const dir=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);
    home.vx=dir*4.5;home.x=Math.max(55,Math.min(NET_X-NET_HALF-34,home.x+home.vx));
    if(keys.has('Space')&&!home.jumping){home.vy=-11.8;home.jumping=true}
    home.vy+=.48;home.y=Math.min(FLOOR,home.y+home.vy);if(home.y>=FLOOR){home.vy=0;home.jumping=false}

    if(state.mode==='local'){
      const awayDir=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
      away.vx=awayDir*4.1;away.x=Math.max(NET_X+NET_HALF+34,Math.min(W-58,away.x+away.vx));
      if(keys.has('KeyW')&&!away.jumping){away.vy=-11;away.jumping=true}
    }else if(!state.servePending){
      const target=ball.x>NET_X?Math.max(NET_X+74,Math.min(W-70,ball.x+22)):W-160;
      const delta=target-away.x;away.vx=Math.sign(delta)*Math.min(2.55,Math.abs(delta)*.06);
      away.x=Math.max(NET_X+NET_HALF+34,Math.min(W-58,away.x+away.vx));
      if(ball.x>NET_X&&ball.x<away.x+16&&ball.y>170&&ball.y<330&&!away.jumping){away.vy=-9.2;away.jumping=true}
    }else away.vx=0;
    away.vy+=.47;away.y=Math.min(FLOOR,away.y+away.vy);if(away.y>=FLOOR){away.vy=0;away.jumping=false}

    if(state.servePending){
      const server=state.server==='home'?home:away,direction=state.server==='home'?1:-1;
      ball.x=state.server==='home'?Math.min(server.x,NET_X-NET_HALF-ball.r-8):Math.max(server.x,NET_X+NET_HALF+ball.r+8);
      ball.y=server.y-server.r*3.35;
      if(state.mode==='cpu'&&state.server==='away'&&--state.serveWait<=0)serveBall();
    }else{
      const previousX=ball.x;ball.vy+=.32;ball.x+=ball.vx;ball.y+=ball.vy;ball.spin+=ball.vx*.025;
      if(ball.y<25){ball.y=25;ball.vy=Math.abs(ball.vy)*.8}
      if(ball.x<ball.r+8){ball.x=ball.r+8;ball.vx=Math.abs(ball.vx)}
      if(ball.x>W-ball.r-8){ball.x=W-ball.r-8;ball.vx=-Math.abs(ball.vx)}

      // Check the full net panel at the moment the ball crosses its side plane.
      if(ball.y+ball.r>NET_TOP&&ball.y-ball.r<NET_BOTTOM){
        const leftFace=NET_X-NET_HALF,rightFace=NET_X+NET_HALF;
        if(previousX+ball.r<=leftFace&&ball.x+ball.r>leftFace){ball.x=leftFace-ball.r-1;ball.vx=-Math.abs(ball.vx)*.72}
        else if(previousX-ball.r>=rightFace&&ball.x-ball.r<rightFace){ball.x=rightFace+ball.r+1;ball.vx=Math.abs(ball.vx)*.72}
      }

      // Only a descending ball can be headed, and a short lock prevents repeat hits.
      for(const [p,side] of [[home,'home'],[away,'away']]){
        if(p.hitCooldown>0)p.hitCooldown--;
        const scale=p.r/46,hx=p.x,hy=p.y-112*scale,dx=ball.x-hx,dy=ball.y-hy,reach=31*scale+ball.r;
        const onCourt=side==='home'?ball.x<NET_X-NET_HALF:ball.x>NET_X+NET_HALF;
        if(onCourt&&ball.vy>0&&dy<0&&dx*dx+dy*dy<reach*reach&&p.hitCooldown===0){
          const offset=Math.max(-1,Math.min(1,dx/reach)),direction=side==='home'?1:-1;
          ball.vx=direction*(3.8+Math.abs(offset)*1.6)+p.vx*.22;ball.vy=-7.4;ball.y=hy-reach-1;p.hitCooldown=14;
        }
      }

      if(ball.y+ball.r>=FLOOR){
        const winner=ball.x<NET_X?'away':'home';
        if(winner==='home'){state.homeScore++;document.querySelector('#home-score').textContent=state.homeScore;announce('POINT!')}
        else{state.awayScore++;document.querySelector('#away-score').textContent=state.awayScore;announce('RIVAL SCORES')}
        if(state.homeScore>=5||state.awayScore>=5){
          state.over=true;state.running=false;state.servePending=false;
          setTimeout(()=>{document.querySelector('#overlay').classList.remove('hidden');document.querySelector('.eyebrow').textContent=state.homeScore>=5?'CHAMPION OF THE COURT':'A VALIANT BELLY';document.querySelector('.intro-card h1').innerHTML=state.homeScore>=5?'YOU<br /><em>WIN!</em>':'GOOD<br /><em>TRY!</em>';document.querySelector('.intro-copy').textContent=`FINAL SCORE  ${state.homeScore} — ${state.awayScore}`;document.querySelector('#start').innerHTML='RUN IT BACK <span>▶</span>';document.querySelector('#status-text').textContent='MATCH COMPLETE'},900)
        }else resetBall(winner);
      }
    }
  }
  if(state.bannerTimer>0){state.bannerTimer--;if(!state.bannerTimer)document.querySelector('#banner').classList.remove('show')}
}
let previousFrame=0,frameDebt=0;
const STEP_MS=1000/60;
function render(now=performance.now()){if(!previousFrame)previousFrame=now;frameDebt=Math.min(frameDebt+now-previousFrame,STEP_MS*5);previousFrame=now;while(frameDebt>=STEP_MS){update();frameDebt-=STEP_MS}ctx.save();if(state.shake>0){ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);state.shake*=.82}drawSky();drawGround();drawSumo(away,true);drawSumo(home);drawBall();ctx.restore();requestAnimationFrame(render)}requestAnimationFrame(render);

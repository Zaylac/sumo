const canvas=document.querySelector('#game');
const ctx=canvas.getContext('2d');
const W=canvas.width,H=canvas.height,FLOOR=472,NET_X=W/2;
const keys=new Set();
const state={running:false,over:false,homeScore:0,awayScore:0,shake:0,serveWait:0,pointText:'',bannerTimer:0,sound:true,mode:'cpu'};
const home={x:258,y:FLOOR,r:46,vx:0,vy:0,face:1,color:'#f35e80',shadow:'#a93c65',jumping:false,hitCooldown:0};
const away={x:702,y:FLOOR,r:38,vx:0,vy:0,face:-1,color:'#63c7df',shadow:'#367da9',jumping:false,hitCooldown:0};
const ball={x:480,y:310,vx:3.2,vy:-2.3,r:16,spin:0};
const skyDots=Array.from({length:48},(_,i)=>({x:(i*197+43)%W,y:45+(i*71)%210,s:i%3===0?3:2}));
function resetBall(toward){ball.x=toward==='home'?650:310;ball.y=350;ball.vx=toward==='home'?-4.1:4.1;ball.vy=-7;ball.spin=0;state.serveWait=0;home.hitCooldown=0;away.hitCooldown=0}
function startGame(){state.running=true;state.over=false;state.homeScore=0;state.awayScore=0;document.querySelector('#home-score').textContent='0';document.querySelector('#away-score').textContent='0';document.querySelector('#overlay').classList.add('hidden');document.querySelector('#status-text').textContent=state.mode==='cpu'?'MATCH IN PROGRESS':'LOCAL TWO PLAYER';resetBall('away');announce('READY? SUMO!')}
function announce(text){const el=document.querySelector('#banner');el.textContent=text;el.classList.add('show');state.bannerTimer=95}
document.querySelector('#start').addEventListener('click',startGame);
document.querySelector('#mode').addEventListener('click',e=>{state.mode=state.mode==='cpu'?'local':'cpu';e.currentTarget.textContent=state.mode==='cpu'?'OPPONENT: CPU':'OPPONENT: LOCAL PLAYER';document.querySelector('#key-hint').innerHTML=state.mode==='cpu'?'<kbd>←</kbd><kbd>→</kbd> MOVE <b>+</b> <kbd>SPACE</kbd> JUMP':'<kbd>A</kbd><kbd>D</kbd> MOVE <b>+</b> <kbd>W</kbd> JUMP · YOU: ARROWS + SPACE';document.querySelector('.away-label').innerHTML=state.mode==='cpu'?'<span>RIVAL</span><span class="badge blue">CPU</span>':'<span>PLAYER 2</span><span class="badge blue">P2</span>'});
document.querySelector('#sound').addEventListener('click',e=>{state.sound=!state.sound;e.currentTarget.innerHTML=state.sound?'♪ <span>SOUND ON</span>':'♪ <span>SOUND OFF</span>'});
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='Enter'&&state.over)startGame()});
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
  // net and posts
  ctx.fillStyle='#f9e2ad';ctx.fillRect(NET_X-8,337,16,FLOOR-337);ctx.fillStyle='#5b4663';ctx.fillRect(NET_X-13,329,26,9);ctx.fillStyle='#fff1ca';ctx.fillRect(NET_X-5,344,2,121);ctx.fillRect(NET_X+3,344,2,121);for(let y=349;y<472;y+=13){ctx.fillStyle='#fff1ca';ctx.fillRect(NET_X-8,y,16,2)}ctx.fillStyle='#ec7290';ctx.fillRect(NET_X-4,322,8,8);
}
function drawSumo(p,far=false){ctx.save();let bob=p.jumping?0:Math.sin(performance.now()/130+(far?1:0))*1.5;let y=p.y+bob;ctx.fillStyle='#4a354066';ctx.beginPath();ctx.ellipse(p.x,FLOOR+3,p.r*.86,8,0,0,Math.PI*2);ctx.fill();
  // feet
  ctx.fillStyle='#432b43';ctx.beginPath();ctx.ellipse(p.x-12,y-2,12,7,-.1,0,Math.PI*2);ctx.ellipse(p.x+12,y-2,12,7,.1,0,Math.PI*2);ctx.fill();
  // body
  ctx.fillStyle=p.color;ctx.beginPath();ctx.ellipse(p.x,y-p.r*.52,p.r*.9,p.r*.9,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.shadow;ctx.lineWidth=4;ctx.stroke();
  // mawashi belt
  ctx.fillStyle='#f7d16e';ctx.fillRect(p.x-p.r*.72,y-p.r*.3,p.r*1.44,8);ctx.fillStyle='#8c4b66';ctx.fillRect(p.x-7,y-p.r*.3,14,11);
  // head and topknot
  ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,y-p.r*1.23,p.r*.52,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.shadow;ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#35243f';ctx.beginPath();ctx.ellipse(p.x,y-p.r*1.78,8,13,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(p.x,y-p.r*1.82,7,Math.PI,Math.PI*2);ctx.fill();
  // face
  const ex=p.x+p.face*7;ctx.fillStyle='#251d34';ctx.beginPath();ctx.arc(ex,y-p.r*1.27,3.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff4d2';ctx.beginPath();ctx.arc(ex+1,y-p.r*1.28,1,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#783751';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x+p.face*12,y-p.r*1.12,5,0.2,Math.PI-.2);ctx.stroke();
  // arm
  ctx.strokeStyle=p.color;ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p.x-p.face*p.r*.55,y-p.r*.65);ctx.lineTo(p.x-p.face*p.r*.92,y-p.r*.38);ctx.stroke();ctx.fillStyle=p.shadow;ctx.beginPath();ctx.arc(p.x-p.face*p.r*.94,y-p.r*.38,5,0,Math.PI*2);ctx.fill();ctx.restore();}
function drawBall(){ctx.save();ctx.translate(ball.x,ball.y);ctx.rotate(ball.spin);ctx.fillStyle='#fff1bf';ctx.beginPath();ctx.arc(0,0,ball.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8c5d73';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#f2788a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,ball.r*.72,-1.1,.6);ctx.stroke();ctx.beginPath();ctx.arc(0,0,ball.r*.72,2.05,3.75);ctx.stroke();ctx.restore()}
function update(){if(state.running&&!state.over){
  const dir=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);home.vx=dir*4.5;home.x+=home.vx;home.x=Math.max(55,Math.min(NET_X-52,home.x));if(keys.has('Space')&&!home.jumping){home.vy=-11.8;home.jumping=true}home.vy+=.48;home.y+=home.vy;if(home.y>=FLOOR){home.y=FLOOR;home.vy=0;home.jumping=false}
  // simple CPU: follow the ball on its half, then hop to return
  if(state.mode==='local'){const d=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);away.vx=d*4.1;away.x+=away.vx;away.x=Math.max(NET_X+48,Math.min(W-58,away.x));if(keys.has('KeyW')&&!away.jumping){away.vy=-11;away.jumping=true}}else{let target=ball.x>NET_X?Math.max(NET_X+74,Math.min(W-70,ball.x+22)):W-160;let ad=target-away.x;away.vx=Math.sign(ad)*Math.min(2.55,Math.abs(ad)*.06);away.x+=away.vx;away.x=Math.max(NET_X+48,Math.min(W-58,away.x));if(ball.x>NET_X&&ball.x<away.x+16&&ball.y>170&&ball.y<330&&!away.jumping){away.vy=-9.2;away.jumping=true}}away.vy+=.47;away.y+=away.vy;if(away.y>=FLOOR){away.y=FLOOR;away.vy=0;away.jumping=false}
  if(state.serveWait>0){state.serveWait--}else{const previousX=ball.x;ball.vy+=.32;ball.x+=ball.vx;ball.y+=ball.vy;ball.spin+=ball.vx*.025;if(ball.y<25){ball.y=25;ball.vy=Math.abs(ball.vy)*.8}if(ball.x<ball.r+8){ball.x=ball.r+8;ball.vx=Math.abs(ball.vx)}if(ball.x>W-ball.r-8){ball.x=W-ball.r-8;ball.vx=-Math.abs(ball.vx)}
    // A low ball hits the face of the net once, then travels back into its own court.
    const netEdge=8;
    if(ball.y+ball.r>337){
      if(previousX+ball.r<=NET_X-netEdge&&ball.x+ball.r>NET_X-netEdge){ball.x=NET_X-netEdge-ball.r-1;ball.vx=-Math.abs(ball.vx)*.72}
      else if(previousX-ball.r>=NET_X+netEdge&&ball.x-ball.r<NET_X+netEdge){ball.x=NET_X+netEdge+ball.r+1;ball.vx=Math.abs(ball.vx)*.72}
    }
    // Only a descending ball can be headed, and a short lock prevents repeat hits.
    for(const [p,side] of [[home,'home'],[away,'away']]){if(p.hitCooldown>0)p.hitCooldown--;const hx=p.x,hy=p.y-p.r*1.23,dx=ball.x-hx,dy=ball.y-hy,reach=p.r*.52+ball.r;const onCourt=side==='home'?ball.x<NET_X-netEdge:ball.x>NET_X+netEdge;if(onCourt&&ball.vy>0&&dy<0&&dx*dx+dy*dy<reach*reach&&p.hitCooldown===0){const offset=Math.max(-1,Math.min(1,dx/reach));const direction=side==='home'?1:-1;ball.vx=direction*(3.8+Math.abs(offset)*1.6)+p.vx*.22;ball.vy=-7.4;ball.y=hy-reach-1;p.hitCooldown=14;}}
    if(ball.y+ball.r>=FLOOR){const winner=ball.x<NET_X?'away':'home';if(winner==='home'){state.homeScore++;document.querySelector('#home-score').textContent=state.homeScore;announce('POINT!')}else{state.awayScore++;document.querySelector('#away-score').textContent=state.awayScore;announce('RIVAL SCORES')}if(state.homeScore>=5||state.awayScore>=5){state.over=true;state.running=false;setTimeout(()=>{document.querySelector('#overlay').classList.remove('hidden');document.querySelector('.eyebrow').textContent=state.homeScore>=5?'CHAMPION OF THE COURT':'A VALIANT BELLY';document.querySelector('.intro-card h1').innerHTML=state.homeScore>=5?'YOU<br /><em>WIN!</em>':'GOOD<br /><em>TRY!</em>';document.querySelector('.intro-copy').textContent=`FINAL SCORE  ${state.homeScore} — ${state.awayScore}`;document.querySelector('#start').innerHTML='RUN IT BACK <span>▶</span>';document.querySelector('#status-text').textContent='MATCH COMPLETE'},900)}else resetBall(winner)}
  }
 }
 if(state.bannerTimer>0){state.bannerTimer--;if(!state.bannerTimer)document.querySelector('#banner').classList.remove('show')}
}
let previousFrame=0,frameDebt=0;
const STEP_MS=1000/60;
function render(now=performance.now()){if(!previousFrame)previousFrame=now;frameDebt=Math.min(frameDebt+now-previousFrame,STEP_MS*5);previousFrame=now;while(frameDebt>=STEP_MS){update();frameDebt-=STEP_MS}ctx.save();if(state.shake>0){ctx.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);state.shake*=.82}drawSky();drawGround();drawSumo(away,true);drawSumo(home);drawBall();ctx.restore();requestAnimationFrame(render)}requestAnimationFrame(render);

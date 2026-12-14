window.initOffice = function initOffice(loadThree) {
  'use strict';
  const office = document.querySelector('.office-scene');
  const pins = [...office.querySelectorAll('.spot')];
  const articles = pins.map(pin=>document.getElementById(pin.getAttribute('aria-controls')));
  const toggle = office.querySelector('.office-motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduce.matches || Boolean(navigator.connection?.saveData);
  let selected = 0, visible = false, starting = false, room;
  function choose(i) {
    selected = i;
    pins.forEach((button,k)=>{
      button.setAttribute('aria-pressed',String(k===i));
      articles[k].hidden = k!==i;
    });
    room?.select(i);
    if (!paused && articles[i].animate)
      articles[i].animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240});
  }
  pins.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  office.addEventListener('click',e=>{
    if(e.target.closest('button'))return;
    const r=office.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    const angle=room?.angle() ?? .2;
    choose(Number(x>.5-(y-.5)*Math.sin(angle))+2*Number(y>.48+(x-.5)*Math.sin(angle)));
  });
  choose(0);
  function update() {
    toggle.classList.toggle('paused',paused);
    toggle.setAttribute('aria-label', paused ? 'オフィスの動きを再生' : 'オフィスの動きを一時停止');
    room?.play(visible && !paused && !document.hidden);
    if (!starting && visible && !paused && !document.hidden) {
      starting = true;
      loadThree().then(()=>{
        room = model();
        if (!room) { toggle.hidden = true; return; }
        room.select(selected);
        update();
      }).catch(()=>{toggle.hidden=true;});
    }
  }
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{paused=!paused;update()});
  reduce.addEventListener('change',()=>{paused=reduce.matches;update()});
  document.addEventListener('visibilitychange',update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting;update() }).observe(office);
  } else visible=true;
  update();

  function model() {
    const T=window.THREE;
    const canvas=office.querySelector('canvas');
    const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
    if(!context) return;
    const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
    renderer.outputEncoding=T.sRGBEncoding;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene();
    scene.background=new T.Color(0xddefff);
    scene.fog=new T.Fog(0xdff6ff,37,47);
    const camera=new T.OrthographicCamera(-10,10,7,-7,.2,80);
    const sun=new T.DirectionalLight(0xfff4e1, .66);
    sun.position.set(-10,17,-5);
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:.5,far:45});
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.normalBias=.024;
    scene.add(new T.HemisphereLight(0xf1faff,0xd3e5ff,.79),sun);
    const white=0xfafcff, ink=0x233956, dark=0x1c2c43, sky=0x91d2ff, blue=0x2475dd, mint=0x14b59e,
          gold=0xffb33c, red=0xf37961, wood=0xe1b683, grey=0xa3bed4, floor=0xc3d6e8, hair=0x2e2633;
    const cube=new T.BoxGeometry(), cyl=new T.CylinderGeometry(.5,.5,1,16);
    const ball=new T.SphereGeometry(.5,14,10), cap=new T.CapsuleGeometry(.5,1,4,10);
    const material=new T.MeshStandardMaterial({roughness:.83});
    const fixed=new T.Group(), moving=new T.Group();
    const parts=new Map(), motions=[];
    const pi=Math.PI;
    function group(parent,x=0,y=0,z=0,angle=0){
      const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);return g;
    }
    // Geometry is batched by shape. Only moving joints need per-frame matrix updates.
    function shape(geo,parent,color,x,y,z,w,h,d,rx=0,rz=0,ry=0){
      const o=new T.Object3D();
      o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
      parent.add(o);
      if(!parts.has(geo))parts.set(geo,[]);
      parts.get(geo).push({o,color});
      return o;
    }
    const box=(...args)=>shape(cube,...args);
    const oval=(...args)=>shape(ball,...args);
    const round=(...args)=>shape(cyl,...args);
    const limb=(p,c,x,y,z,r,h,a=0,roll=0)=>shape(cap,p,c,x,y,z,r,h/2,r,a,roll);
    function plant(x,z,s=1,y=0){
      const g=group(fixed,x,y,z);
      g.scale.setScalar(s);
      round(g,white,0,.37,0,.74,.74,.74);
      round(g,0x896748,0,.74,0,.62,.035,.62);
      for(let i=0;i<9;i++){
        const a=2.4*i, len=1.24-(i%4)*.1;
        const stem=group(g,0,.63,0,a);
        oval(stem,[0x0b9473,0x48c58a,0x149e82,0x70d88e][i%4],0,.55+i%3*.085,.29,.38,len,.18,.38+i%3*.26);
      }
    }
    function chair(x,z,rotation,shade=0x35658f) {
      const g=group(fixed,x,0,z,rotation);
      round(g,ink,0,.39,0,.14,.7,.14);
      for(let i=0;i<5;i++){
        const leg=group(g,0,0,0,2*pi*i/5);
        box(leg,ink,0,.14,.27,.085,.08,.56);
        oval(leg,ink,0,.077,.51,.15,.15,.15);
      }
      box(g,shade,0,.72,0,1,.17,.97);
      box(g,shade,0,1.19,-.46,1,.99,.15,-.13);
      box(g,ink,0,1.12,-.57,.12,.85,.07,-.13);
    }
    function table(x,z,w,d,top=white) {
      const g=group(fixed,x,0,z);
      for(const side of [-1,1]) {
        box(g,white,side*(w/2-.26),.61,0,.13,1.2,d*.83);
        box(g,grey,side*(w/2-.26),.06,0,.23,.09,d*.94);
      }
      box(g,top,0,1.19,0,w,.16,d);
      box(g,grey,0,1,0,w-.42,.16,.22);
      return g;
    }
    function paper(parent,x,z,c=white,rot=.15){
      const g=group(parent,x,1.292,z,rot);
      box(g,c,0,0,0,.58,.026,.76);
      for(let i=0;i<4;i++)box(g,grey,-.04,.02,-.22+i*.096,i===0?.27:.39,.01,.032);
    }
    function cup(parent,x,z,c=blue){
      round(parent,c,x,1.43,z,.26,.33,.26);
      round(parent,0x725444,x,1.602,z,.205,.01,.205);
      oval(parent,c,x+.135,1.43,z,.16,.19,.08);
    }
    function chart(g,x,y,z,w,h){
      box(g,white,x,y,z,w,h,.035);
      box(g,ink,x-w*.24,y+h*.35,z+.025,w*.34,h*.045,.018);
      for(let i=0;i<6;i++){
        const amount=[.18,.32,.23,.48,.36,.62][i];
        box(g,i===5?mint:blue,x+w*(-.385+i*.088),y+h*(amount/2-.36),z+.03,w*.058,amount*h,.02);
      }
      round(g,sky,x+w*.275,y,z+.04,h*.55,.027,h*.55,pi/2);
      shape(new T.CylinderGeometry(.5,.5,1,28,1,false,0,4.3),g,blue,x+w*.275,y,z+.071,h*.55,.03,h*.55,pi/2);
      round(g,white,x+w*.275,y,z+.115,h*.29,.02,h*.29,pi/2);
    }
    function screen(parent,x,z,angle,graphs=false){
      const g=group(parent,x,1.27,z,angle);
      box(g,ink,0,.035,0,.53,.06,.34);
      box(g,ink,0,.25,0,.11,.45,.1);
      box(g,dark,0,.82,0,1.45,.95,.12);
      if(graphs)chart(g,0,.82,.074,1.34,.84);
      else{
        box(g,white,0,.82,.072,1.34,.84,.02);
        box(g,blue,-.51,.82,.094,.32,.84,.018);
        for(let i=0;i<4;i++){
          box(g,i===0?mint:sky,-.2,1.09-.17*i,.1,.1,.1,.015);
          box(g,grey,.2,1.09-.17*i,.1,.5,.055,.014);
        }
      }
      box(g,ink,0,.04,.82,.88,.061,.31);
      for(let i=0;i<3;i++)box(g,grey,0,.075,.725+i*.09,.77,.012,.031);
      oval(g,ink,.61,.052,.76,.14,.1,.21);
      return g;
    }
    function cabinet(x,z,w){
      box(fixed,0xd0deee,x,.73,z,w,1.46,1.02);
      box(fixed,wood,x,1.5,z,w+.1,.095,1.1);
      for(let i=0;i<Math.round(w);i++){
        const u=x-w/2+.51+i;
        box(fixed,white,u,.77,z+.52,.965,1.33,.045);
        box(fixed,grey,u+.3,1.17,z+.56,.05,.22,.05);
      }
    }
    // The street-facing windows, horizon and four work areas
    box(fixed,floor,0,-.16,0,33,.3,25);
    for(let i=-9;i<=9;i++)box(fixed,0xd6e3ef,i*1.7,0,0,.016,.009,22);
    for(let i=-7;i<=7;i++)box(fixed,0xd6e3ef,0,0,i*1.7,32,.009,.016);
    box(fixed,0xd2edff,0,3.1,-8.7,36,7,.19);
    for(let i=-13;i<=13;i++){
      const h=2.1+Math.abs(i*7)%5*.48;
      box(fixed,0x9acbec,i*1.26,h/2,-8.49,1.12,h,.12);
      for(let j=0;j<4;j++)box(fixed,0xbfe1fa,i*1.26,h-.46*j-.25,-8.4,.84,.15,.05);
    }
    for(let i=-5;i<=5;i++)box(fixed,white,i*2.9,3,-8.2,.14,6,.21);
    for(let i=0;i<=2;i++)box(fixed,white,0,.35+i*2.7,-8.18,32,.13,.25);
    box(fixed,white,0,.22,-8.05,32,.45,.42);
    for(const x of [-10.35,10.35]){
      for(let i=0;i<8;i++){
        if (i===3 || i===4) continue;
        box(fixed,0xcbdfec,x,.76,i*2-7,.48,1.54,1.96);
        box(fixed,wood,x,1.55,i*2-7,.54,.085,1.98);
      }
    }
    for(const [x,z,tint] of [[-5.35,-4.21,0x9ac8ee],[5.28,-4.31,0xa1dbd8],[-5.25,4.67,0xa1dbd8],[5.28,4.67,0x9ac8ee]]){
      box(fixed,tint,x,.013,z,7.88,.025,5.94);
    }
    // Conference room
    cabinet(-5.3,-7.35,6);
    plant(-8.6,-6.1,1.28);plant(-1.21,-7.32,1.25);
    box(fixed,ink,-5.3,3.27,-7.72,4.68,2.69,.21);
    chart(fixed,-5.3,3.27,-7.58,4.46,2.45);
    const meeting=table(-5.35,-3.95,4.75,2.34,wood);
    for(const s of [-1,1]){
      chair(-5.35+s*2.87,-3.97,-s*pi/2,0x287dc6);
      paper(meeting,s*1.81,-.24,white,-s*.3);
      cup(meeting,s*1.49,.49,s===1?red:blue);
    }
    chair(-5.35,-2.2,pi,0x287dc6);
    paper(meeting,0,.61);
    box(meeting,0x24456e,0,1.36,0,.56,.155,.31);
    // Marketing workshop
    cabinet(4.8,-7.36,7);
    const board=group(fixed,4.5,3.24,-7.58);
    box(board,grey,0,0,0,5.4,2.88,.23);
    box(board,white,0,0,.14,5.23,2.71,.06);
    for(let i=0;i<4;i++){
      box(board,blue,-1.89+i*1.26,.99,.19,1,.12,.018);
      for(let j=0;j<[3,1,2,2][i];j++){
        const x=-1.93+i*1.26+(j%2)*.17;
        box(board,[gold,sky,red,0x69ddbe][(i+j)%4],x,.51-j*.61,.22,.76,.49,.02,0,.05*(i-1));
        box(board,white,x,.57-j*.61,.24,.5,.053,.02);
      }
    }
    plant(8.74,-6.9,1.48);
    const strategy=table(5.48,-3.25,4.8,1.94);
    paper(strategy,-1.75,.21);paper(strategy,1.43,.1,0xffed9a);cup(strategy,.46,.42,mint);
    box(strategy,ink,-.8,1.32,-.05,1.21,.065,.9);
    box(strategy,0x597492,-.8,1.72,.35,1.21,.78,.065,.17);
    chair(4.65,-1.77,pi,0x188d97);
    chair(8.38,-3.18,-pi/2,0x188d97);
    // Customer service & analytics desks
    for(const s of [-1,1]){
      const x=s*5.37, z=4.32;
      const desk=table(x,z,6.02,2.84,white);
      box(desk,s===1?0x3c96e4:0x32bca9,0,1.59,0,5.7,.68,.075);
      screen(desk,-1.25,.38,.14,s===1);
      screen(desk,1.26,.38,-.1,s===1);
      screen(desk,1.04,-.52,pi);
      cup(desk,-2.35,.86,gold);
      cup(desk,1.89,-.79,blue);
      paper(desk,-1.8,-.73);paper(desk,2.24,.65,white,-.25);
      for(let i=0;i<5;i++)box(desk,[white,sky,blue,white,mint][i],-2.6+.2*i,1.66,-.41,.17,.76,.56);
      plant(x+.1,z-.54,.39,1.27);
      chair(x-1.25,z+1.89,pi);
      chair(x+1.23,z+1.89,pi);
      chair(x+1.04,z-1.98,0);
    }
    plant(-9.12,2.6,1.17);plant(9.1,2,1.35);
    plant(-1.78,6.48,1.1);plant(1.8,6.6,1.09);
    plant(1.52,-2.55,.98);
    cabinet(0,-7.33,2);
    for (let k=0;k<7;k++) box(fixed,[sky,blue,white,mint][k%4],-.72+.22*k,1.95,-7.31,.21,.82,.62);

    const V=(x,y,z)=>new T.Vector3(x,y,z);
    const up=V(0,1,0);
    function connect(bone,a,b){
      bone.position.copy(a).lerp(b,.5);
      const axis=b.clone().sub(a);
      bone.scale.y=(axis.length()+bone.scale.x*.65)/2;
      bone.quaternion.setFromUnitVectors(up,axis.normalize());
    }
    function person(x,z,yaw,shirt,hairColor,style,job,phase){
      const walk=job==='walk', seated=!walk && job!=='pitch';
      const skin=[0xffc9a1,0xf6b98f,0xfed4ac,0xe5a27a][phase%4];
      const g=group(moving,x,0,z,yaw);
      const hip=seated?.92:1.18;
      const torso=group(g,0,hip,0);
      oval(g,ink,0,hip,0,.73,.4,.54);
      oval(torso,shirt,0,.445,0,.79,1.07,.55,.085);
      limb(torso,shirt,0,.67,.03,.38,.88,0,pi/2);
      round(torso,white,0,.863,.064,.38,.085,.38);
      round(torso,skin,0,.952,.064,.27,.2,.27);
      const head=group(torso,0,1.27,.115);
      oval(head,skin,0,0,0,.79,.87,.76);
      for(const s of [-1,1]){
        oval(head,skin,s*.37,-.032,.01,.135,.215,.126);
        oval(head,hair,s*.158,-.045,.347,.052,.081,.038);
        oval(head,hairColor,s*.334,.135,-.02,.145,.35,.46);
      }
      oval(head,hairColor,0,.19,-.045,.86,.63,.83);
      oval(head,hairColor,0,.025,-.217,.78,.67,.49);
      oval(head,hairColor,-.149,.23,.247,.55,.24,.29,.1,.26);
      if(style==='bun')oval(head,hairColor,.04,.3,-.407,.41,.42,.45);
      if(style==='bob')oval(head,hairColor,0,-.045,-.174,.94,1.12,.584);
      if(style==='glasses'){
        for(const sign of [-1,1]) {
          shape(new T.TorusGeometry(.12,.018,5,14),head,ink,sign*.168,-.048,.357,1,1,1);
        }
        box(head,ink,0,-.049,.37,.11,.026,.029);
      }
      if(job==='phone'){
        shape(new T.TorusGeometry(.445,.05,6,20,pi),head,dark,0,.056,0,1,1,1);
        for(const s of [-1,1]) oval(head,blue,.432*s,-.029,.015,.161,.33,.26);
        box(head,ink,-.389,-.119,.298,.036,.034,.505);
        oval(head,ink,-.35,-.119,.52,.17,.095,.079);
      }
      const limbs=[];
      for(const s of [-1,1]){
        const upper=limb(g,shirt,0,0,0,.225,1), lower=limb(g,shirt,0,0,0,.185,1);
        const hand=oval(g,skin,0,0,0,.202,.19,.222);
        const thigh=limb(g,ink,0,0,0,.281,1), shin=limb(g,ink,0,0,0,.229,1);
        const shoe=oval(g,dark,0,0,0,.262,.21,.46);
        limbs.push({s,upper,lower,hand,thigh,shin,shoe});
      }
      if(walk){
        box(g,blue,-.322,1.59,.37,.59,.74,.1,.09,-.2);
        box(g,white,-.31,1.87,.43,.32,.08,.02,0,-.2);
      }
      motions.push(t=>{
        const beat=t*2+phase*1.64;
        const stride=t*7.2+phase;
        const typing=job==='type'||job==='phone';
        if(walk){
          const step=(t*2.52+phase*2)%48;
          g.position.x=12-Math.abs(step-24);
          g.rotation.y=step<24?pi/2:-pi/2;
          g.position.y=.06*Math.abs(Math.sin(stride));
        }
        head.rotation.y=(typing?.16:.42)*Math.sin(beat*.61);
        head.rotation.x=(seated?.19:0)+.085*Math.sin(beat*1.5);
        torso.rotation.x=(typing?.084:.033)+.035*Math.sin(beat);
        for(const {s,upper,lower,hand,thigh,shin,shoe} of limbs){
          const swing=walk?Math.sin(stride)*s:0;
          const lift=walk?Math.max(0,Math.cos(stride)*s):0;
          const knee=V(.2*s,seated?.84:.61+.13*lift,seated?.7:.055+.22*swing+.16*lift);
          const foot=V(.2*s,.13+.23*lift,seated?.76:.42*swing);
          connect(thigh,V(s*.19,hip,0),knee);
          connect(shin,knee,foot);
          shoe.position.copy(foot);shoe.position.z+=.078;
          let elbow=V(s*.44,hip+.19,.27), end=V(s*.244,hip+.426,.768);
          if (walk){
            elbow=V(s*.434,hip+.16,-.19*swing);
            end=V(s*.41,hip-.29,.09-.36*swing);
            if(s===-1){elbow.set(-.48,1.28,.2);end.set(-.27,1.48,.49)}
          }else if(typing){
            end.y+=.052*Math.sin(t*13+2*s+phase);
            end.x+=.08*Math.sin(beat*2);
            if(job==='phone' && s===1){
              elbow.set(.61,hip+.47,.4);end.set(.46,hip+1.18,.09);
            }
          }else if(job==='pitch'){
            elbow.set(s*.52,hip+.31,.25);end.set(s*.33,hip+.56,.585);
            if(s<0){
              elbow.set(-.81,hip+.83,.05);
              end.set(-1.22,hip+1.18+.27*Math.sin(beat),-.15);
            }
          }else {
            end.y+=.04*Math.sin(beat*2);
            if(s>0)end.y+=.55*Math.max(0,Math.sin(beat));
          }
          connect(upper,V(s*.355,hip+.68,.095),elbow);
          connect(lower,elbow,end);
          hand.position.copy(end);
        }
      });
    }
    person(-8.22,-3.97,pi/2,blue,hair,'glasses','talk',1);
    person(-2.48,-3.97,-pi/2,0xff9163,0x714329,'bun','talk',2);
    person(-5.35,-2.2,pi,0x1d9b9b,hair,'short','talk',3);
    person(6.8,-5.7,-.47,0x295d9c,hair,'bob','pitch',3);
    person(4.65,-1.77,pi,0xf5a83d,0x764331,'short','talk',4);
    person(8.38,-3.18,-pi/2,0x20ac9e,hair,'glasses','talk',5);
    person(-4.33,2.34,0,0x3064ad,hair,'bun','phone',6);
    person(-6.62,6.21,pi,0xf57c62,0x734935,'bob','type',1);
    person(-4.14,6.21,pi,0xf6fbff,hair,'short','type',3);
    person(4.12,6.21,pi,blue,0x7a4633,'bun','type',5);
    person(6.6,6.21,pi,0x4cbfba,hair,'short','type',4);
    person(6.41,2.34,0,0xf0ae39,hair,'glasses','type',2);
    person(0,.72,pi/2,0xff835c,hair,'bun','walk',7);
    person(0,-.52,-pi/2,0x196cc2,0x644239,'short','walk',19);

    fixed.updateMatrixWorld(true);
    const updates=[],dynamicMeshes=new Set();
    for (const [geometry,items] of parts) {
      const mesh=new T.InstancedMesh(geometry,material,items.length);
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.frustumCulled=false;
      items.forEach(({o,color},i)=>{
        mesh.setMatrixAt(i,o.matrixWorld);
        mesh.setColorAt(i,new T.Color(color).convertSRGBToLinear());
        let parent=o.parent;
        while(parent.parent)parent=parent.parent;
        if(parent===moving){updates.push({o,i,mesh});dynamicMeshes.add(mesh)}
      });
      scene.add(mesh);
    }
    let width,height,frame,lastFrame,time=0,running=false;
    const anchors=[V(-5.35,1.86,-4.72),V(4.4,2,-4.3),V(-6.42,2.5,3.91),V(4.16,2.44,4.25)];
    let yaw=.2,goal=.2,focus=-.38,destination=-.38,dirty=true;
    function draw(){
      for(const move of motions)move(time);
      moving.updateMatrixWorld(true);
      for(const {mesh,o,i} of updates){
        mesh.setMatrixAt(i,o.matrixWorld);
      }
      for (const mesh of dynamicMeshes) mesh.instanceMatrix.needsUpdate=true;
      if (dirty){
        const elevation=.655;
        camera.position.set(Math.sin(yaw)*Math.cos(elevation)*32,1.55+Math.sin(elevation)*32,focus+Math.cos(yaw)*Math.cos(elevation)*32);
        camera.lookAt(0,1.55,focus);
        camera.updateMatrixWorld();
        const span=Math.max(20.3,13.8*width/height);
        camera.left=-span/2;camera.right=span/2;
        camera.top=span*height/width/2;camera.bottom=-camera.top;
        camera.updateProjectionMatrix();
        anchors.forEach((point,i)=>{
          const p=point.clone().project(camera);
          const x=T.MathUtils.clamp((1+p.x)*50,22,79);
          pins[i].style.setProperty('--x',x+'%');
          pins[i].style.setProperty('--y',((1-p.y)*height/2-(width<460?16:22))+'px');
        });
        dirty=false;
      }
      renderer.render(scene,camera);
    }
    function animate(now){
      const dt=lastFrame==null?0:now-lastFrame;
      if(lastFrame==null||dt>=40){
        lastFrame=now;
        time+=Math.min(.1,dt*.001);
        if(Math.abs(goal-yaw)+Math.abs(destination-focus)>.0005){
          yaw+=(goal-yaw)*.165;
          focus+=(destination-focus)*.165;
          dirty=true;
        }
        draw();
      }
      if(running)frame=requestAnimationFrame(animate);
    }
    function play(active){
      if(active===running)return;
      running=active;
      cancelAnimationFrame(frame);
      lastFrame=null;
      if(active)frame=requestAnimationFrame(animate);
    }
    function resize(){
      width=office.clientWidth;height=office.clientHeight;
      dirty=true;
      renderer.setSize(width,height,false);draw();
    }
    new ResizeObserver(resize).observe(office);
    resize();
    canvas.addEventListener('webglcontextlost',()=>{play(false);canvas.hidden=true;toggle.hidden=true});
    return {
      play,
      angle:()=>yaw,
      select(i){goal=i%2?-.2:.2;destination=i<2?-.38:.68}
    };
  }
};

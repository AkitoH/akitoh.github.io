// Small orthographic diorama. Batch identical shapes into instanced meshes.
window.createTown = function createTown(element, choose) {
  'use strict';
  const T = window.THREE;
  const canvas = element.querySelector('canvas');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});
  if (!context) return;
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  scene.background = new T.Color(0xd9efff);
  scene.fog = new T.Fog(0xd9efff, 33, 45);
  const camera = new T.OrthographicCamera(-12,12,8,-8,.1,80);
  const sun = new T.DirectionalLight(0xfff7ed, .85);
  sun.position.set(-9,16,10);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-17,right:17,bottom:-17,top:17,near:.2,far:48});
  sun.shadow.normalBias = .035;
  sun.shadow.mapSize.set(1024,1024);
  scene.add(sun,new T.HemisphereLight(0xe9f7ff,0xb8d9ff,.59));

  const cube = new T.BoxGeometry();
  const round = new T.CylinderGeometry(.5,.5,1,24);
  const leaf = new T.IcosahedronGeometry(.55,1);
  const batches = new Map();
  const matte = new T.MeshStandardMaterial({roughness:.88,flatShading:true});
  function part(shape, color, x,y,z, w,h,d, tilt=0,roll=0) {
    if (!batches.has(shape)) batches.set(shape, []);
    const obj = new T.Object3D();
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    obj.rotation.set(tilt,0,roll);
    obj.updateMatrix();
    batches.get(shape).push([obj.matrix,color]);
  }
  const box = (...args) => part(cube,...args);
  const white=0xfcffff, glass=0x428cce, navy=0x25477d, blue=0x1974d2;
  const grass=0x93ddbc, road=0x7193b6, concrete=0xd5e4ee;

  // Roads, crosswalks, sidewalks and plaza
  box(0xe3f1fa,0,-.27,0,60,.4,50);
  for (const z of [3.55,-5.9]) {
    box(road,0,-.05,z,58,.12,2.2);
    for (let x=-22; x<=22; x+=1.5) box(white,x,.016,z,.68,.02,.055);
  }
  box(road,0,-.04,0,2.3,.12,47);
  for (let z=-15;z<17;z+=1.35) {
    if (Math.abs(z-3.55)>1.6 && Math.abs(z+5.9)>1.6) box(white,0,.03,z,.055,.02,.6);
  }
  for (const sign of [-1,1]) {
    box(concrete,sign*7,.015,-1.2,11.55,.14,7.05);
    box(grass,sign*6.8,.035,8.65,11.1,.14,7.6);
    for (let i=-2;i<=2;i++) {
      box(white,sign*1.65,.031,3.55+i*.39,.55,.025,.21);
      box(white,i*.39,.04,3.55+sign*1.4,.21,.025,.49);
    }
  }
  function tree(x,z,s=1) {
    part(round,0x866659,x,.5*s,z,.15*s,.94*s,.15*s);
    part(leaf,0x2bb590,x,1.2*s,z,s,1.47*s,s);
    part(leaf,0x70dc9e,x-.1*s,1.54*s,z+.025,s*.81,1.1*s,s*.81);
  }
  for (let i=-11;i<=11;i+=2) {
    if (Math.abs(i)>1 && Math.abs(i)!==5) tree(i,1.72,.95);
    if (Math.abs(i)>1) tree(i,5.6,.75);
  }
  // Municipal building with glazed wings and a clock tower
  function offices(x,z,w,d,floors,trim) {
    box(white,x,.52*floors+.1,z,w,floors*1.04,d);
    for (let i=0;i<floors;i++) {
      const y=.58+i*1.04;
      box(trim,x,y,z,w+.035,.6,d+.035);
      box(white,x,y+.42,z,w+.2,.13,d+.19);
    }
    for (let k=-w/2+.1;k<w/2;k+=.69)
      box(white,x+k,.52*floors+.1,z+d/2,.09,floors*1.04,.12);
    box(0xaac7df,x,1.04*floors+.12,z,w-.3,.08,d-.32);
    box(white,x+.45,1.04*floors+.32,z-.4,1.1,.36,.64);
  }
  offices(-5.7,-1.52,7,3.48,3,glass);
  box(white,-5.7,2.29,-.1,2.36,4.45,1.5);
  box(navy,-5.7,4.58,-.1,2.63,.19,1.78);
  box(blue,-5.7,4.78,-.1,2.2,.22,1.36);
  for (const side of [-1,1]) {
    box(0x98dff9,-5.7+side*.95,2.54,.666,.17,3.72,.06);
    box(glass,-5.7+side*.44,1,.67,.83,1.81,.07);
    part(round,white,-5.7+side*.97,1.05,1.31,.23,2,.23);
  }
  box(blue,-5.7,2.08,1,2.9,.17,1.4);
  part(round,navy,-5.7,3.47,.71,1.2,.09,1.2,Math.PI/2);
  part(round,white,-5.7,3.47,.78,1.04,.07,1.04,Math.PI/2);
  box(navy,-5.7,3.62,.83,.07,.35,.04);
  box(navy,-5.54,3.43,.83,.37,.065,.04,0,-.3);
  for(let i=0;i<3;i++) box(white,-5.7,.12+i*.066,1.73-i*.15,2.65,.12,.4);

  // Sawtooth roofs, loading bays and the factory's administration wing
  box(white,5.6,1.26,-1,7,2.4,3.8);
  for(let i=0;i<3;i++){
    const x=3.32+i*2.3;
    box(blue,x,2.87,-1,2.54,.17,4.1,0,.36);
    box(0x71cef4,x+.93,2.84,-1,.22,.81,3.8);
    for(let k=0;k<6;k++) box(0x91bedf,x+.16*k,2.52+.06*k,.878,.18,.17+k*.12,.12);
    box(navy,x,1.19,.92,1.72,1.86,.12);
    for(let j=0;j<5;j++) box(0x9ec8e1,x,.48+j*.34,1.01,1.6,.285,.09);
    box(blue,x,2.12,1,1.96,.12,.56);
  }
  for(const x of [6.9,8.2]) {
    part(round,white,x,2.6,-2.6,.69,5.24,.69);
    for(const y of [4.12,4.82]) part(round,0xff775b,x,y,-2.6,.71,.36,.71);
    part(round,navy,x,5.25,-2.6,.61,.075,.61);
  }
  offices(9.91,-1.25,2.37,3.3,3,0x2f89c4);
  for (let i=0;i<3;i++) box(0xe2955e,8.15+i*.52,.39,1.68,.48,.54,.56);

  // Neighbourhood beyond the main street
  function house(x,z,color) {
    box(white,x,.93,z,2.4,1.72,2.24);
    for(const side of [-1,1]){
      box(color,x+side*.62,2.04,z,1.54,.18,2.56,0,-side*.44);
      box(glass,x+side*.61,1.12,z+1.13,.58,.67,.06);
    }
    box(white,x,1.89,z,.94,.34,2.17);
    box(0x7a99b2,x,.69,z+1.13,.48,1.17,.09);
  }
  for(let i=-5;i<=5;i++) {
    const x=i*3.55;
    if (!i) continue;
    house(x,8.5,i%2 ? 0x477fbd : 0x43bab9);
    house(x,-8.7,i%3 ? 0x65a2ca : 0x6795e1);
    tree(x+1.45,-7.65,.8);
    tree(x+1.4,7,.85);
    offices(x*1.4,-13,4,3,2+Math.abs(i*3)%5,0x9ac6ed);
    offices(x*1.5,13,4.1,2.7,2,0x97c8ee);
  }
  for(const sign of [-1,1]){
    offices(sign*15,-1,3.65,4.2,4,0x72addb);
    for(let i=0;i<4;i++) tree(sign*12,-4+1.48*i);
  }
  function vehicle(x,z,color,cargo) {
    box(color,x,.34,z,1.54,.46,.7);
    box(cargo?white:navy,x-.14,.68,z,1,.32,.64);
    box(color,x-.13,.85,z,1.03,.09,.7);
    if(cargo) box(white,x-.37,.78,z,1.22,.91,.83);
    for(const side of [-1,1]) part(round,navy,x+.49*side,.22,z,.37,.82,.37,Math.PI/2);
  }
  vehicle(-3.36,3.03,0xffb62e,false);
  vehicle(5.88,4.1,blue,true);
  vehicle(-9,4.1,white,false);
  for(const [shape,items] of batches) {
    const mesh = new T.InstancedMesh(shape,matte,items.length);
    items.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,new T.Color(color).convertSRGBToLinear());
    });
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const pins = [...element.querySelectorAll('.pin')];
  const sites = [new T.Vector3(-5.7,4.95,0),new T.Vector3(5.65,3.45,0)];
  const paths = sites.map((site,i)=>{
    const line = new T.CatmullRomCurve3([
      new T.Vector3(i?3.55:-3.55,2.5,8.5),new T.Vector3(i?2:-2,3.4,4.4),new T.Vector3(site.x,1.7,1.4)
    ]);
    const material = new T.MeshBasicMaterial();
    const dots = new T.InstancedMesh(leaf,material,19);
    const pose = new T.Object3D();
    for(let j=0;j<19;j++) {
      line.getPointAt(j/18,pose.position);
      pose.scale.setScalar(j===0 || j===18 ? .36 : .145);
      pose.updateMatrix();
      dots.setMatrixAt(j,pose.matrix);
    }
    scene.add(dots);
    return {dots,line};
  });
  const packet = new T.Mesh(leaf,new T.MeshBasicMaterial({color:0xffffff}));
  packet.scale.setScalar(.31);
  scene.add(packet);
  let sent=0;
  const target = new T.Vector3();
  let destination=0, stage=0, yaw=.26, drag=0, zoom=0, pan=0;
  let paused=false, visible=false, request, last, pointer;
  function draw(time) {
    request = null;
    const w=element.clientWidth, h=element.clientHeight;
    if (!w || !h) return;
    const rect = element.getBoundingClientRect();
    const progress=T.MathUtils.smoothstep((innerHeight-rect.top)/(h+.15*innerHeight),0,1);
    const speed = paused ? 1 : 1-Math.exp(-Math.min(90,time-(last??time-16))*.009);
    last=time;
    const direction=destination?1:-1;
    const angle=drag+(.42-.24*progress)*-direction;
    const goal=progress*(.07+stage*.048);
    const shift=direction*progress*(.95+stage*.28);
    yaw+=(angle-yaw)*speed;
    zoom+=(goal-zoom)*speed;
    pan+=(shift-pan)*speed;
    const span=Math.max(22.5,14.9*w/h)*(1-zoom);
    const elevation=.55+(.16*(1-progress));
    target.set(pan,1.85,0);
    camera.position.set(31*Math.sin(yaw)*Math.cos(elevation),31*Math.sin(elevation),31*Math.cos(yaw)*Math.cos(elevation)).add(target);
    camera.lookAt(target);
    camera.left=-span/2;
    camera.right=span/2;
    camera.top=span*h/w/2;
    camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const flight = paused ? 1 : T.MathUtils.clamp((time-sent)/1150,0,1);
    packet.visible=stage>0 && flight<1;
    if (packet.visible) paths[destination].line.getPointAt(stage===1 ? flight : 1-flight,packet.position);
    for (const [i,point] of sites.entries()) {
      const pin = pins[i], pos=point.clone().project(camera);
      const margin=pin.offsetWidth/2+6;
      pin.style.setProperty('--x', T.MathUtils.clamp((pos.x+1)*w/2,margin,w-margin)+'px');
      pin.style.setProperty('--y', Math.max(pin.offsetHeight+8,(1-pos.y)*h/2-23)+'px');
      paths[i].dots.visible = destination===i && stage>0;
      paths[i].dots.material.color.setHex(stage===2 ? 0x00a584 : 0x006eff).convertSRGBToLinear();
    }
    renderer.render(scene,camera);
    element.classList.add('live');
    if (packet.visible || Math.abs(angle-yaw)+Math.abs(goal-zoom)+Math.abs(shift-pan)>.002) redraw();
  }
  function redraw() {
    if (visible && !request) request=requestAnimationFrame(draw);
  }
  new ResizeObserver(()=>{
    renderer.setSize(element.clientWidth,element.clientHeight,false);
    redraw();
  }).observe(element);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;redraw()}).observe(element);
  addEventListener('scroll',()=>{if(!paused) redraw()}, {passive:true});

  // Horizontal drag or tap a building. Vertical swipes retain native scrolling.
  canvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    pointer={x:e.clientX,y:e.clientY,drag};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if (!pointer || !e.isPrimary) return;
    drag=T.MathUtils.clamp(pointer.drag+(e.clientX-pointer.x)*1.65/canvas.clientWidth,-.48,.48);
    redraw();
  });
  canvas.addEventListener('pointercancel',()=>{pointer=null});
  canvas.addEventListener('pointerup',e=>{
    if (!pointer || !e.isPrimary) return;
    const tap=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<7;
    pointer=null;
    if (!tap) return;
    const r=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    for (const [i,site] of sites.entries()) {
      const region=new T.Box3(new T.Vector3(site.x-4,0,-3.6),new T.Vector3(site.x+4,5.3,1.8));
      if(ray.ray.intersectsBox(region)) choose(pins[i].dataset.place);
    }
  });
  canvas.addEventListener('webglcontextlost',()=>element.classList.remove('live'));
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;redraw()});
  element.querySelector('.map-hint').textContent='横にドラッグで回転・建物を選択';
  return {
    select(id, step) {
      destination = id==='business' ? 1 : 0;
      stage=step;
      sent=performance.now();
      drag=0;
      redraw();
    },
    pause(value) { paused=value; redraw(); }
  };
};

// Previous town demo, loaded only by the local preview.
window.initTown = function initTown(loadThree) {
  let paused = true, nearTown = false, mounting = false;
  const examples = {
    public: [
      {
        title:'市民ホールの予約に答える',
        notes:[['市外に住む方からの質問','「ホールを借りたいのですが、いつから予約できますか？」']],
        actions:['AIの回答案を見る']
      },
      {
        title:'このまま案内できますか？',
        notes:[['AIの回答案','「ご利用日の3か月前から予約できます。」'],['市民ホールの利用案内','市内の方は3か月前、市外の方は1か月前から受付。']],
        actions:['そのまま使う','1か月前に直す'],
        correct:1, hint:'質問した方は市外にお住まいです。利用案内の「市外の方」を確認してください。'
      },
      {
        title:'職員が確認した回答',
        notes:[['窓口からのご案内','「市外にお住まいの方は、ご利用日の1か月前から予約できます。」'],['業務の変化','AIが下書きし、職員が条件と根拠を照合。確認の手順も次の担当者に残せます。']]
      }
    ],
    business: [
      {
        title:'見積もりの依頼を引き継ぐ',
        notes:[['営業担当の商談メモ','「特注部品の納期は製造の田中さんが木曜に確認。営業の佐藤さんが金曜までに見積書を送る。」']],
        actions:['案件一覧にまとめる']
      },
      {
        title:'見積書の送付は誰の担当？',
        notes:[['木曜まで　製造・田中','部品の納期を確認して営業に共有'],['金曜まで　営業・佐藤','納期を記載した見積書を取引先に送付']],
        actions:['田中さん・木曜','佐藤さん・金曜'],
        correct:1, hint:'田中さんは納期確認の担当です。見積書を送付する行を確認してください。'
      },
      {
        title:'次の対応がチームに伝わる',
        notes:[['見積書の送付　未対応','担当は営業の佐藤さん。金曜が期限です。'],['業務の変化','商談メモを「担当・期限・状態」で共有すると、不在時もチームの誰もが次の対応を確認できます。']]
      }
    ]
  };
  const town = document.querySelector('.town');
  const exercise = document.querySelector('.exercise');
  const task = document.querySelector('#task');
  const feedback = document.querySelector('#feedback');
  const choices = document.querySelectorAll('.audience button');
  const pins = document.querySelectorAll('.town .pin');
  const stages = {public:0, business:0};
  let place = 'public', map;
  function showStage(focus = false) {
    const step = stages[place];
    const data = examples[place][step];
    const complete = !data.actions;
    document.querySelector('#place').textContent = place === 'public' ? '市役所｜窓口対応の模擬体験' : '工場｜引き継ぎの模擬体験';
    document.querySelector('#step').textContent = '0' + (step + 1) + ' / 03';
    task.textContent = data.title;
    const material = document.querySelector('#material');
    material.replaceChildren();
    for (const [label, body] of data.notes) {
      const row = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = label;
      row.append(heading, body);
      material.append(row);
    }
    const actions = document.querySelector('#actions');
    actions.replaceChildren();
    feedback.textContent = '';
    exercise.classList.toggle('complete', complete);
    const labels = data.actions || ['もう一度試す', place === 'public' ? '工場を体験' : '市役所を体験'];
    labels.forEach((label, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => {
        if (complete && i === 1) {
          const next = place === 'public' ? 'business' : 'public';
          stages[next] = 0;
          select(next, true);
          return;
        }
        if (data.correct != null && data.correct !== i) {
          feedback.textContent = data.hint;
          return;
        }
        stages[place] = complete ? 0 : step + 1;
        showStage(true);
      });
      actions.append(button);
    });
    map?.select(place, step);
    if (focus) {
      task.focus({preventScroll:true});
      if (task.getBoundingClientRect().top < 74 || actions.getBoundingClientRect().bottom > innerHeight)
        exercise.scrollIntoView({block:'nearest'});
    }
  }
  function select(id, focus = false) {
    place = id;
    for (const button of choices) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-pressed', String(panel.id === id));
      panel.hidden = panel.id !== id;
    }
    for (const pin of pins) pin.setAttribute('aria-pressed', String(pin.dataset.place === id));
    showStage(focus);
  }
  for (const button of choices) button.addEventListener('click', () => select(button.getAttribute('aria-controls')));
  for (const pin of pins) pin.addEventListener('click', () => select(pin.dataset.place));
  for (const details of document.querySelectorAll('.example details')) details.open = false;
  if (town) {
    select(place);
    exercise.hidden = false;
  }

  async function mountTown() {
    if (mounting || paused || !nearTown || !window.createTown) return;
    mounting = true;
    try {
      await loadThree();
      map = window.createTown(town, id => select(id));
      map?.select(place, stages[place]);
      map?.pause(paused);
    } catch {
      town.classList.remove('live');
    }
  }
  if (town && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      nearTown = entry.isIntersecting;
      mountTown();
    }, {rootMargin:'260px'});
    observer.observe(town);
  } else nearTown = !!town;
  return value => {
    paused = value;
    mountTown();
    map?.pause(paused);
  };
};

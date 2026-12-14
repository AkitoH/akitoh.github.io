(() => {
  'use strict';
  const header = document.querySelector('header');
  const toggle = document.querySelector('#toggle');
  function menu(open) {
    header.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  }
  toggle.addEventListener('click', e => {
    menu(!header.classList.contains('open'));
    if (!e.detail && header.classList.contains('open')) header.querySelector('nav a').focus();
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      menu(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', e => {
    if (!header.contains(e.relatedTarget)) menu(false);
  });
  matchMedia('(min-width: 901px)').addEventListener('change', () => menu(false));
  const scroll = () => header.classList.toggle('solid', window.scrollY > 36);
  addEventListener('scroll', scroll, {passive:true});
  scroll();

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
  const pins = town.querySelectorAll('.pin');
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
  select(place);
  exercise.hidden = false;

  const scene = document.querySelector('.scene');
  const canvas = scene.querySelector('canvas');
  const motion = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = Boolean(navigator.connection?.saveData);
  let paused = reduced.matches || saveData;
  let three, nearTown = false, mounting = false;
  function loadThree() {
    return three ??= load('assets/three.min.js');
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
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      nearTown = entry.isIntersecting;
      mountTown();
    }, {rootMargin:'260px'});
    observer.observe(town);
  } else nearTown = true;
  let visible = true;
  let started = false;
  let render, request, previous, lastPaint;
  let elapsed = 0;
  const duration = 24000;
  function paint() {
    const phase = (elapsed % duration) / duration;
    const travel = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    const scrollDepth = Math.min(1, Math.max(0, window.scrollY / scene.clientHeight));
    scene.style.transform = 'scale(' + (1 + .075 * travel + .32 * scrollDepth ** 2) + ')';
    motion.querySelector('.progress').style.strokeDashoffset = 1 - phase;
    render?.(phase);
  }
  function tick(now) {
    if (previous != null) elapsed += Math.min(100, now - previous);
    previous = now;
    if (!lastPaint || now - lastPaint >= 32) {
      paint();
      lastPaint = now;
    }
    request = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(request);
    previous = null;
    motion.classList.toggle('paused', paused);
    motion.setAttribute('aria-label', paused ? '背景の動きを再生' : '背景の動きを一時停止');
    mountTown();
    map?.pause(paused || document.hidden);
    if (paused || !visible || document.hidden) return;
    if (!started) {
      started = true;
      Promise.all([loadThree(), load('assets/dx/flow.js')])
        .then(initLights).catch(() => { canvas.hidden = true; });
    }
    request = requestAnimationFrame(tick);
  }

  motion.hidden = false;
  motion.addEventListener('click', () => { paused = !paused; update(); });
  reduced.addEventListener('change', () => { paused = reduced.matches || saveData; update(); });
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(scene);
  }
  update();

  function load(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = resolve;
      script.onerror = reject;
      script.src = src;
      document.head.append(script);
    });
  }

  async function initLights() {
    const bytes = Uint8Array.from(atob(window.dxFlow), c => c.charCodeAt(0));
    const {instance} = await WebAssembly.instantiate(bytes);
    const flow = instance.exports;
    const routes = flow.route_count(), samples = flow.samples(), count = flow.light_count();
    const tracks = new Float32Array(flow.memory.buffer, flow.init(), routes * samples * 2);
    const lights = new Float32Array(flow.memory.buffer, flow.frame(0), count * 4);
    const T = window.THREE;
    const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'})
      || canvas.getContext('webgl', {alpha:true, antialias:true, powerPreference:'low-power'});
    if (!context) return;
    const renderer = new T.WebGLRenderer({canvas, context, alpha:true});
    const world = new T.Scene();
    const camera = new T.OrthographicCamera(0,1860,0,846,.1,10);
    camera.position.z = 1;

    // Two triangles per segment give consistent soft edges at any pixel density.
    const vertices = [], edges = [], indices = [];
    for (let i = 0; i < routes * samples; i++) {
      const begin = i % samples === 0;
      const end = i % samples === samples - 1;
      const a = (begin ? i : i-1)*2, b = (end ? i : i+1)*2;
      const dx = tracks[b]-tracks[a], dy = tracks[b+1]-tracks[a+1];
      const length = Math.hypot(dx,dy);
      for (const sign of [-1,1]) {
        vertices.push(tracks[i*2] + sign*dy/length*5, tracks[i*2+1] - sign*dx/length*5, 0);
        edges.push(sign);
      }
      const j = i*2;
      if (!end) indices.push(j,j+1,j+2, j+1,j+3,j+2);
    }
    const ribbon = new T.BufferGeometry();
    ribbon.setAttribute('position', new T.Float32BufferAttribute(vertices,3));
    ribbon.setAttribute('edge', new T.Float32BufferAttribute(edges,1));
    ribbon.setIndex(indices);
    const common = {transparent:true, depthWrite:false, depthTest:false, blending:T.AdditiveBlending};
    world.add(new T.Mesh(ribbon, new T.ShaderMaterial({
      ...common, side:T.DoubleSide,
      vertexShader:`
        attribute float edge;
        varying float vEdge;
        void main(){
          vEdge = edge;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader:`
        varying float vEdge;
        void main(){
          float d = abs(vEdge);
          float bright = .58*exp(-d*d*54.);
          gl_FragColor = vec4(vec3(.07,.81,1.) + bright*.45, bright + .26*exp(-d*3.));
        }`
    })));

    const buffer = new T.InterleavedBuffer(lights,4).setUsage(T.DynamicDrawUsage);
    const points = new T.BufferGeometry();
    points.setAttribute('position',new T.InterleavedBufferAttribute(buffer,2,0));
    points.setAttribute('intensity',new T.InterleavedBufferAttribute(buffer,2,2));
    const scale = {value:1};
    const packets = new T.Points(points,new T.ShaderMaterial({
      ...common, uniforms:{scale},
      vertexShader:`
        attribute vec2 intensity;
        uniform float scale;
        varying float power;
        void main(){
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, 0., 1.);
          gl_PointSize = max(1.,intensity.x * scale);
          power = intensity.y;
        }`,
      fragmentShader:`
        varying float power;
        void main(){
          float d = 2.*length(gl_PointCoord-.5);
          float core = 1.-smoothstep(.065,.17,d);
          float halo = (1.-smoothstep(.0,1.,d))*exp(-d*3.);
          gl_FragColor = vec4(vec3(.08,.82,1.)+core, (halo*1.45+core)*power);
        }`
    }));
    packets.frustumCulled = false;
    world.add(packets);
    render = phase => {
      flow.frame(phase);
      buffer.needsUpdate = true;
      renderer.render(world,camera);
    };
    // Match the photographic plate's object-fit: cover and object-position.
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const fit = Math.max(w/1860,h/846);
      const offset = parseFloat(getComputedStyle(scene.querySelector('img')).objectPosition)/100;
      camera.left = (1860-w/fit)*offset;
      camera.right = camera.left + w/fit;
      camera.top = (846-h/fit)/2;
      camera.bottom = camera.top + h/fit;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
      renderer.setSize(w,h,false);
      scale.value = fit * renderer.getPixelRatio();
      paint();
    }
    new ResizeObserver(resize).observe(scene);
    resize();
  }
})();

'use strict';

// One small, transparent viewport for the three apparitions. motion.js supplies
// visible time and stops the entire scene when paused, offscreen or hidden.
function makeCosmos(home) {
  let view = home.querySelector('.cosmos');
  const bar = document.querySelector('header');
  const stage = home.querySelector('.stage');
  const intro = home.querySelector('.intro');
  const tag = intro.querySelector('.kicker');
  const title = intro.querySelector('h1');
  const names = ['black-hole','pulsar','quasar'];
  const interval = 20, arrival = 1.6, steady = 11.6;
  const fallAt = arrival + steady;
  let clock = -1.3, prepare = null, draw = null, width = 0, lost = false;

  // Anchor the orbit in the negative space next to the format line. The scale
  // is the radius of the shadow in CSS pixels, independent of screen density.
  function layout() {
    const w = home.clientWidth, edge = bar.offsetHeight;
    const left = stage.offsetLeft + intro.offsetLeft;
    const gap = intro.offsetTop + title.offsetTop - edge;
    let x = left + .91 * intro.offsetWidth, y = edge + gap * .49;
    let radius = Math.min(59, gap * .245, w * .033);
    if (w <= 740) {
      const end = left + tag.lastElementChild.offsetLeft + tag.lastElementChild.offsetWidth;
      x = (w + end) / 2;
      y = intro.offsetTop - 2;
      radius = Math.min(23, (w - end) / 8.6);
    } else if (w <= 1100) {
      x = left + .97 * intro.offsetWidth;
      y = edge + (intro.offsetTop - edge) * .61;
      radius = Math.min(w * .034, (intro.offsetTop - edge) * .285);
    }
    const size = Math.round(Math.max(11, radius) * 10);
    view.style.left = x + 'px';
    view.style.top = y + 'px';
    view.style.width = size + 'px';
    view.style.height = size * .56 + 'px';
    width = Math.min(840, Math.round(size * Math.min(2, Math.max(1.35, devicePixelRatio))));
  }
  function hide() {
    if (view.hidden) return;
    view.hidden = true;
    delete view.dataset.object;
  }
  function reset() { clock = -1.3; hide(); }
  function smooth(x) {
    const u = Math.max(0, Math.min(1, x));
    return u*u*(3-2*u);
  }
  function advance(dt) {
    if (lost || !width) return;
    // Let the GPU compile during the opening delay instead of blocking the
    // first visible frame. No second context is requested in the linen theme.
    if (!prepare) prepare = compile();
    clock += dt;
    if (!draw) draw = prepare();
    if (!draw || clock < 0) return;
    const t = clock % interval;
    if (t >= fallAt + 1.65) { hide(); return; }
    const kind = Math.floor(clock / interval) % names.length;
    const grow = smooth(t / arrival);
    const fall = smooth((t - fallAt) / .86);
    const echo = Math.max(0, (t - fallAt - .61) / 1.04);
    const scale = (.12 + .88 * grow) * (1 - fall);
    if (view.width !== width) {
      view.width = width;
      view.height = Math.round(width * .56);
    }
    draw(kind, t, grow, scale, fall, echo);
    if (view.dataset.object !== names[kind]) {
      view.dataset.object = names[kind];
      view.hidden = false;
    }
  }

  function compile() {
    const gl = view.getContext('webgl', {
      alpha:true, antialias:false, depth:false, powerPreference:'low-power'
    });
    if (!gl) return () => fallback(view.getContext('2d'));
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const program = gl.createProgram();
    function attach(type, code) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `
      attribute vec2 point;
      varying vec2 uv;
      void main() {
        uv = point * vec2(5.,2.8);
        gl_Position = vec4(point,0.,1.);
      }
    `);
    attach(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    return () => {
      if (parallel && !gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)) return null;
      return renderer(gl,program);
    };
  }
  function renderer(gl,program) {
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      console.warn('MIDBLITZ: sky shader',gl.getProgramInfoLog(program));
      const next = view.cloneNode();
      view.replaceWith(next);
      view = next;
      return fallback(view.getContext('2d'));
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const point = gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    // Mipmapped noise keeps the orbiting gas filaments stable on smaller screens.
    const texture = new Uint8Array(256*256);
    let seed = 9841;
    for (let i=0; i<texture.length; i++) {
      seed = seed * 16807 % 2147483647;
      texture[i] = seed & 255;
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const type = gl.getUniformLocation(program, 'kind');
    const state = gl.getUniformLocation(program, 'state');
    const ripple = gl.getUniformLocation(program, 'echo');
    return (kind, t, grow, scale, fall, echo) => {
      gl.viewport(0,0,view.width,view.height);
      gl.uniform1i(type,kind);
      gl.uniform4f(state, t,grow,scale,fall);
      gl.uniform1f(ripple,echo);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }
  view.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; hide(); });
  view.addEventListener('webglcontextrestored', () => { lost = false; prepare = draw = null; });

  // Keep the same cadence on machines where the browser has disabled WebGL.
  function fallback(ctx) {
    if (!ctx) return () => {};
    const circle = Math.PI*2;
    function oval(x,y,rx,ry,color,line=0) {
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,circle);
      if (line) {
        ctx.lineWidth=line;
        ctx.strokeStyle=color;
        ctx.stroke();
      } else {
        ctx.fillStyle=color;
        ctx.fill();
      }
    }
    function light(rx,ry,color) {
      ctx.save();
      ctx.scale(rx,ry);
      const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
      gradient.addColorStop(0,color);
      gradient.addColorStop(1,color.slice(0,7)+'00');
      ctx.fillStyle=gradient;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    return (kind,t,grow,scale,fall,echo) => {
      const unit = view.width/10, spin = t*1.85+1.4*fall;
      const tint = ['#ff7848','#66caff','#e678ff'][kind];
      ctx.setTransform(unit,0,0,unit,view.width/2,view.height/2);
      ctx.clearRect(-5,-3,10,6);
      ctx.save();
      ctx.globalAlpha=grow*(1-fall);
      ctx.scale(scale,scale);
      ctx.rotate([-.17-.045*Math.sin(.53*t),.44-.32*Math.sin(spin),-.45-.04*Math.cos(.56*t)][kind]);
      light(3,2,tint+'70');
      if (kind===0) {
        light(4.5,.55,tint+'b0');
        for(let i=0;i<32;i++) {
          const r=1+i*.019;
          ctx.beginPath();
          ctx.ellipse(0,0,r*1.08,r,0,Math.PI,circle);
          ctx.strokeStyle=i%3?'#ffa26188':'#ffce98ba';
          ctx.lineWidth=.025;
          ctx.stroke();
        }
        oval(0,0,.94,.94,'#040306');
        oval(0,0,.94,.94,'#ffc590',.038);
      } else {
        const wobble = Math.cos(spin);
        for (const sign of [-1,1]) {
          if (kind===1) {
            for(let i=0;i<6;i++) {
              const r=.26+.12*i+.045*wobble;
              oval(0,sign*r,.71*r,r,tint+'56',.016);
            }
          }
          for(let i=0;i<12;i++){
            ctx.save();
            ctx.rotate(.014*(i-6)*(kind===1?2:1));
            const length=sign*(3.25+.35*Math.sin(spin+i));
            const ray=ctx.createLinearGradient(0,0,length,0);
            ray.addColorStop(0,'#ffffff');
            ray.addColorStop(.29,tint+'80');
            ray.addColorStop(1,tint+'00');
            ctx.fillStyle=ray;
            ctx.beginPath();
            ctx.moveTo(0,0);
            ctx.lineTo(length,-.18);
            ctx.lineTo(length,.18);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      ctx.globalCompositeOperation='lighter';
      if(kind!==1) {
        const hole=kind===0;
        for(let i=0;i<48;i++){
          const r=(hole ? 1.38 : .1)+(hole ? .056 : .039)*i;
          ctx.globalAlpha=grow*(1-fall)*(.17+.14*Math.sin(i*2.9+spin))*(1-i/49);
          oval(0,0,hole?r:r*.35,hole?r*.15:r,tint,.046);
        }
      }
      ctx.globalAlpha=grow*(1-fall);
      if(kind===0)light(3.9,.13,'#fff2bf');
      else {
        light(.94,.94,tint);
        light(.56,.56,'#ffffff');
        oval(0,0,.215,.215,'#ffffff');
      }
      ctx.restore();
      ctx.globalAlpha=Math.sin(fall*Math.PI);
      light(2,.05,tint);
      if(echo>0) {
        ctx.globalAlpha=.4*Math.sin(echo*Math.PI)*(1-echo);
        oval(0,0,echo*2,echo*2,tint,.04);
      }
      ctx.globalAlpha=1;
    };
  }

  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D grain;
    uniform int kind;
    uniform vec4 state;
    uniform float echo;
    #define time state.x
    #define grow state.y
    #define size state.z
    #define fall state.w

    mat2 turn(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c,-s,s,c);
    }
    float sq(float x) { return x*x; }
    float glow(float x, float width) { return 1./(1.+sq(x/width)); }
    float noise(vec2 p) { return texture2D(grain, p/256.).r; }
    float gas(vec2 p) {
      return .53*noise(p) + .29*noise(p*2.37) + .18*noise(p*5.87);
    }
    // Project rings at different orbital velocities. Sampling on a circle avoids
    // a texture seam as the near side of the disk passes in front of the core.
    float bands(float r, float a, float spin) {
      float f = a + spin/(.55+r*.63);
      vec2 flow = vec2(r*9.+.8*sin(f),3.*cos(f)+r);
      float n = gas(flow);
      float fine = gas(flow*vec2(4.5,1.9)+vec2(n,0.));
      return .13 + 3.8*sq(n)*(.23+2.*sq(fine));
    }

    // Inclined disk with an apparent upper image of the far side, a fainter
    // lower image and a narrow, bright photon ring around the black silhouette.
    vec3 hole(vec2 p, out float shadow) {
      p = turn(.17+.045*sin(.53*time)+.22*fall) * p;
      float b = length(p);
      float inc = .14+.026*sin(.71*time);
      vec2 q = vec2(p.x,p.y/inc);
      float mu = -q.y/max(length(q),.001)*sqrt(1.-inc*inc);
      float bend = .17*sq(1.-mu);
      float r = 2.*b*b/max(.001,bend+sqrt(bend*bend+4.*b*b*(1.-mu*mu)));
      float spin = time*1.72 + 3.*fall;
      float light = 1.-.56*p.x/max(b,.001);
      float ring = b-.94;
      shadow = 1.-smoothstep(.935,1.03,b);
      float disk = smoothstep(1.33,1.65,r)*(1.-smoothstep(2.4,4.7,r));
      disk *= 2.7*exp(-.85*max(r-1.6,0.))*light;
      float strands = bands(r,atan(q.y,q.x+.00001),spin);
      vec3 warm = mix(vec3(1.,.44,.26),vec3(.85,.088,.068),smoothstep(1.48,3.8,r));
      vec3 col = warm * disk * strands;
      float interior = smoothstep(.47,.97,b);
      float lower = glow(ring-.105,.055)*(1.-smoothstep(-.86,.05,p.y));
      col += vec3(.87,.29,.12)*lower*(.5+.7*gas(p*15.+spin)) * light;
      col += vec3(1.,.61,.39)*glow(ring,.015)*1.75*light;
      col += vec3(.86,.21,.08)*glow(ring,.105)*.55*light;
      col += vec3(.54,.096,.037)*glow(ring,.46)*.23*light*interior;
      col += vec3(.9,.26,.09)*glow(p.y+.17,.24)*glow(p.x,2.4)*.21*interior;
      return col;
    }

    // Rotating magnetic axis. The near and far cones trade brightness and
    // a family of projected dipole field lines connects the two polar caps.
    vec3 pulsar(vec2 p) {
      float spin = time*1.85+1.4*fall;
      p = turn(-.44+.32*sin(spin)+.4*fall)*p;
      float b = length(p), x = abs(p.x);
      float pulse = .65+.35*sq(cos(spin));
      float side = .83+.38*cos(spin)*sign(p.x);
      vec3 blue = vec3(.17,.55,1.);
      vec3 col = blue*(.35+.48*pulse)*glow(b,.53);
      float axis = p.y/(.044+.16*x);
      float clouds = gas(vec2(x*2.2-time*4.,axis*6.));
      float beam = glow(axis,1.) + .65*glow(abs(axis)-.86,.18);
      col += blue*beam*(.35+clouds)*glow(x,1.68)*side*pulse;
      col += vec3(.61,.91,1.) * glow(axis,.11)*glow(x,1.72)*side;
      float theta = atan(p.y,p.x+.0001);
      float line = b/(.18+sq(sin(theta)));
      float arcs = glow(sin(line*9.5+sin(spin)*.72),.16)*glow(line,1.53);
      float flow = gas(vec2(line*7.,p.x/max(b,.001)*8.-time*3.));
      col += blue*(.09+arcs)*(.08+2.3*flow*flow)*glow(b,1.23);
      float burst = fract(time*.5);
      col += blue*glow(x-.8-1.6*burst,.09)*glow(axis,.65)*.11*sin(burst*3.14159);
      col += vec3(.52,.81,1.)*(2.+pulse)*glow(b,.245);
      col += vec3(.92,.98,1.)*(1.-smoothstep(.19,.28,b))*2.;
      col += blue*glow(b-.32,.042)*(.35+clouds);
      return col;
    }

    // A compact turbulent disk and two collimated jets with travelling knots.
    vec3 quasar(vec2 p) {
      p = turn(.45+.04*cos(time*.56)-fall*.38)*p;
      vec2 q = vec2(p.y,p.x*(2.62+.2*sin(time*.89)));
      float r = length(q), b = length(p), x = abs(p.x);
      float spin = 2.6*time + fall*4.;
      float clouds = bands(r,atan(q.y,q.x+.0001)+r*.73,spin);
      float dust = gas(p*4.+time*.13);
      vec3 pink = vec3(1.,.18,.36), violet = vec3(.48,.27,1.);
      vec3 col = mix(pink,violet,smoothstep(.62,2.,r)) * (clouds+.055)
        * glow(r,.68)*2.7*(1.-smoothstep(1.27,2.35,r));
      col += pink*glow(b,.71)*(.14+.52*dust);
      float v = p.y/(.031+.055*x);
      float spiral = sin(x*6.-3.*time)*.62;
      float gasFlow = gas(vec2(x*4.2-time*5.,v*2.1));
      float knots = .48+sq(.5+.5*sin(x*9.-time*4.));
      float sheath = glow(v+spiral,.57) + .55*glow(v-spiral,.35);
      col += mix(violet,pink,gasFlow)*sheath*knots*(.21+2.4*gasFlow)*glow(x,2.8);
      col += vec3(.58,.68,1.)*glow(v,.18)*(.84+knots)*glow(x,2.4)*1.68;
      col += vec3(1.,.85,.64)*(4.6+.5*sin(time*2.1))*glow(b,.2);
      col += violet*glow(v,2.8)*sq(gasFlow)*glow(x-2.7,.86);
      return col;
    }

    void main() {
      vec3 tint = kind==0 ? vec3(1.,.49,.28) : kind==1 ? vec3(.37,.79,1.) : vec3(.93,.45,.87);
      float radius = length(uv);
      float cover = 1.-smoothstep(.68,1.,length(uv/vec2(5.,2.8)));
      float shadow = 0.;
      vec3 col = vec3(0.);
      if (size>.01) {
        vec2 p = uv/max(.045,size);
        if (kind==0) col = hole(p,shadow);
        else if (kind==1) col = pulsar(p);
        else col = quasar(p);
        col *= 1.-smoothstep(.68,1.,length(p/vec2(5.,2.8)));
      }
      float flare = sin(fall*3.14159);
      col *= grow*(1.-fall)*(1.+flare);
      col += tint * (flare+.22*sin(3.14159*grow)) * (glow(uv.y,.018)*glow(uv.x,1.65)+glow(radius,.19));
      float wave = glow(radius-echo*2.18,.036+echo*.12);
      col += tint * (wave*.28+glow(radius,.27)*2.)*smoothstep(0.,.16,echo)*sq(1.-echo);
      col = (1.-exp(-col))*cover;
      float alpha = max(shadow*grow*(1.-fall),max(col.r,max(col.g,col.b)));
      gl_FragColor = vec4(col,alpha);
    }
  `;

  return {advance,layout,reset};
}

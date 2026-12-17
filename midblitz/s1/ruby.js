'use strict';
// A cut stone in two pieces. Coordinates are in the artwork's 972 × 941 space.
// Each piece has a perimeter, raised bevel, crown facets, an aperture and a girdle.
function makeRuby(canvas, bitmap) {
  const options = {alpha:true, antialias:true, depth:true, powerPreference:'low-power'};
  const gl = canvas.getContext('webgl2',options) || canvas.getContext('webgl',options);
  if (!gl) return null;
  const vertices = [];
  function face(a,b,c,wall=0) {
    const [u,v,w] = b.map((val,i)=>val-a[i]);
    const [x,y,z] = c.map((val,i)=>val-a[i]);
    let nx=v*z-w*y, ny=w*x-u*z, nz=u*y-v*x;
    const length = Math.hypot(nx,ny,nz);
    if (!length) return;
    const sign = nz<0 ? -1 : 1;
    nx*=sign/length; ny*=sign/length; nz*=sign/length;
    for (const point of [a,b,c]) vertices.push(...point,nx,ny,nz,wall);
  }
  function strip(a,b,wall) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      face(a[i],a[j],b[i],wall);
      face(b[i],a[j],b[j],wall);
    }
  }
  function side(loop) {
    strip(loop,loop.map(([x,y])=>[x,y,-58]),1);
  }
  function half(outline,ridge,inner,opening,corners) {
    const rim=outline.map(([x,y])=>[x,y,0]);
    const window=opening.map(([x,y])=>[x,y,0]);
    strip(rim,ridge,0);
    strip(inner,window,0);
    side(rim);
    side(window);
    // Split each broad face at the observed junctions in the ruby.
    for(let i=0;i<3;i++) {
      const next=(i+1)%3, start=corners[i], end=corners[i+1];
      const seam = Math.round((start+end)/2);
      for(let j=start;j<end;j++)
        face(ridge[j],ridge[(j+1)%ridge.length],j<seam?inner[i]:inner[next]);
      face(ridge[seam],inner[i],inner[next]);
    }
  }
  half(
    [[161,76],[143,103],[144,242],[149,410],[162,549],[134,621],[152,780],
     [171,797],[499,779],[578,805],[831,784],[696,652],[490,450],[361,323],[327,262],[274,184],[202,100]],
    [[177,99,10],[157,118,11],[160,267,19],[168,407,23],[189,537,27],[165,620,19],[184,752,21],
     [209,763,20],[500,746,29],[578,780,17],[774,761,9],[668,656,16],[467,464,30],[327,336,19],[305,277,25],[253,197,17],[199,125,13]],
    [[280,445,36],[218,699,31],[480,641,40]],
    [[302,478],[254,670],[451,623]],[0,6,10,17]
  );
  half(
    [[185,56],[311,35],[526,57],[594,43],[872,68],[884,76],[896,102],[907,313],[884,369],
     [901,621],[904,750],[880,775],[862,783],[844,778],[798,708],[572,437],[204,86]],
    [[216,72,8],[341,78,27],[540,92,23],[604,70,21],[850,91,16],[867,96,11],[877,123,15],[873,304,18],[851,365,23],
     [860,603,27],[877,732,13],[865,753,9],[848,748,8],[828,728,11],[796,681,14],[595,430,23],[244,110,12]],
    [[502,171,31],[794,141,37],[718,399,39]],
    [[538,192],[774,164],[711,366]],[0,4,12,17]
  );
  const program = gl.createProgram();
  function compile(type,src) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,`
    precision highp float;
    attribute vec3 position, normal;
    attribute float side;
    uniform mat3 turn;
    varying vec2 uv;
    varying vec3 n, world;
    varying float edge;
    void main() {
      vec3 p=position-vec3(520.,420.,0.);
      // Calibrate the front of the model to the original photograph at rest.
      uv=position.xy / vec2(972.,941.);
      p.xy*=1.-p.z/2100.;
      world=turn*p;
      n=turn*normal;
      edge=side;
      float w=1.-world.z/2100.;
      vec2 view=world.xy+vec2(34.,-50.5)*w;
      gl_Position=vec4(view/vec2(486.,-470.5),-world.z/410.,w);
    }
  `);
  compile(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D stone;
    uniform vec3 light;
    uniform vec2 phase;
    varying vec2 uv;
    varying vec3 n, world;
    varying float edge;
    void main() {
      vec3 eye=normalize(vec3(0.,0.,2100.)-world);
      vec3 normal=normalize(n);
      vec3 r=reflect(-eye,normal);
      vec3 tex=texture2D(stone,uv).rgb;
      float l=clamp(dot(r,light),0.,1.);
      float stripe=dot(r,vec3(.84,.46,.12)) + phase.x;
      float soft=1./(1.+85.*stripe*stripe);
      vec3 prism=(vec3(stripe)+vec3(-.013,0.,.015))*49.;
      vec3 line=1./(vec3(1.)+prism*prism);
      vec3 shade=tex*(.966+.062*l);
      // A soft box and a narrow, spectrally separated strip reflect in each facet.
      vec3 reflection=vec3(1.,.58,.44)*(.13*soft+.34*pow(l,65.))+
                      line*vec3(.34,.24,.25);
      float rim=1.-abs(dot(normal,eye));
      if(edge>.5) {
        float s=sin(world.z*.043+phase.y*.47+dot(uv,vec2(18.,11.)));
        shade=mix(vec3(.27,.002,.025),vec3(.98,.07,.042),.51+.47*s);
        reflection+=vec3(.95,.65,.56)*pow(max(0.,s),11.)*.56;
      } else {
        reflection+=vec3(.53,.08,.04)*rim*rim;
      }
      vec3 color=shade+reflection*(1.-shade*.72);
      gl_FragColor=vec4(color,1.);
    }
  `);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for(const [name,size,offset] of [['position',3,0],['normal',3,3],['side',1,6]]) {
    const attribute=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute,size,gl.FLOAT,false,28,offset*4);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  if (gl.texStorage2D) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }
  const turn=gl.getUniformLocation(program,'turn');
  const phase=gl.getUniformLocation(program,'phase');
  const light=gl.getUniformLocation(program,'light');
  const m=new Float32Array(9);
  return function draw(width,yaw,pitch,roll,t) {
    if(canvas.width!==width) {
      canvas.width=width;
      canvas.height=Math.round(width*941/972);
      gl.viewport(0,0,width,canvas.height);
    }
    const a=Math.cos(yaw), b=Math.sin(yaw);
    const c=Math.cos(pitch), d=Math.sin(pitch);
    const e=Math.cos(roll), f=Math.sin(roll);
    m.set([a*e+b*d*f,a*f-b*d*e,-b*c,-c*f,c*e,-d,b*e-a*d*f,b*f+a*d*e,a*c]);
    gl.uniformMatrix3fv(turn,false,m);
    const x=.34*Math.sin(.63*t)+yaw*1.14, y=-.3+.21*Math.cos(.82*t)+pitch;
    gl.uniform3f(light,x,y,Math.sqrt(1-x*x-y*y));
    gl.uniform2f(phase,.72*Math.sin(.67*t)-.1+yaw*.65,1.35*t);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);
  };
}

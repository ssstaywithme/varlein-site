(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,39504,e=>{"use strict";var t=e.i(43476),o=e.i(71645);let r={"top-left":{anchor:[0,-.2],dir:[0,1]},"top-center":{anchor:[.5,-.2],dir:[0,1]},"top-right":{anchor:[1,-.2],dir:[0,1]},left:{anchor:[-.2,.5],dir:[1,0]},right:{anchor:[1.2,.5],dir:[-1,0]},"bottom-left":{anchor:[0,1.2],dir:[0,-1]},"bottom-center":{anchor:[.5,1.2],dir:[0,-1]},"bottom-right":{anchor:[1,1.2],dir:[0,-1]}},i=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,a=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uScale;
uniform float uTime;
uniform vec2 uSource;
uniform vec2 uAim;
uniform float uReach;
uniform vec3 uColor;
uniform float uSpread;
uniform float uLength;
uniform float uFade;
uniform float uSaturation;
uniform float uPulsating;
uniform float uNoise;
uniform float uDistortion;
uniform float uDensity;
uniform float uSharpness;
uniform float uGlow;
uniform float uHaze;
uniform float uAtmosphere;
uniform float uIntensity;
uniform vec4 uShadow;
uniform vec4 uPulses[4];
uniform vec2 uIntro;
uniform float uLight;
uniform float uOpacity;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);
}

float shape(float strength, float width) {
  float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 delta = coord - uSource;
  float distance = length(delta);
  vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;
  float slope = fwidth(angle);
  float depth = distance / uReach;

  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);
  float spread = pow(max(angle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;
  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));
  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) {
    fragColor = vec4(0.0);
    return;
  }

  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;
  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;
  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0;
  float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;
  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);

  if (uHaze > 0.0) {
    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze);
  }

  if (uShadow.z > 0.0) {
    vec2 toCursor = uShadow.xy - uSource;
    float cursorDistance = length(toCursor);
    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);
    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);
    float trail = max(along - 1.0, 0.0);
    float width = uShadow.w * along + 0.22 * trail * cursorDistance;
    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);
    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind;
    rayLight *= 1.0 - uShadow.z * 0.62 * shade;
  }

  float boost = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 wave = uPulses[i];
    if (wave.z <= 0.0) continue;
    float x = (depth - wave.x) / wave.y;
    boost += wave.z * exp(-x * x);
  }
  float light = (rayLight * (1.0 + boost) + glowLight) * reveal;

  if (uNoise > 0.0) {
    float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123);
    light *= 1.0 - uNoise + uNoise * n;
  }

  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);
  float gray = dot(tint, vec3(0.299, 0.587, 0.114));
  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;

  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  if (uLight > 0.5) {
    vec3 color = hue * light;
    float energy = max(color.r, max(color.g, color.b));
    vec3 tone = clamp(1.0 - (1.0 - hue / max(max(hue.r, max(hue.g, hue.b)), 1e-4)) * 1.8, 0.0, 1.0);
    float warm = clamp((min(tone.r, tone.g) - tone.b) * 2.0, 0.0, 1.0);
    vec3 ink = tone * (mix(0.66, 0.94, warm) - 0.1 * smoothstep(0.4, 1.2, energy));
    float density = clamp(0.82 * (1.0 - exp(-1.5 * energy * energy)) * uOpacity + grain, 0.0, 1.0);
    fragColor = vec4(ink * density, density);
    return;
  }
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  float top = max(hue.r, max(hue.g, hue.b));
  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);
  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;
  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity, level * uOpacity);
}`,n=(e,t,o)=>Math.min(o,Math.max(t,e)),l=(e,t,o)=>{let r=e.createShader(t);return r?(e.shaderSource(r,o),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS))?r:(console.error(e.getShaderInfoLog(r)),e.deleteShader(r),null):null},s=e=>{let t=n(e,0,1);return t*t*t*(t*(6*t-15)+10)};e.s(["default",0,({raysOrigin:e="top-center",raysColor:u="#ffffff",raysSpeed:h=1,lightSpread:f=.5,rayLength:c=3,rayDensity:d=1,tilt:m=0,raySharpness:p=.35,glow:g=.6,haze:v=.25,atmosphere:x=1,intensity:w=1,pulsating:y=!1,fadeDistance:S=1,saturation:b=1,followMouse:A=!0,mouseInfluence:M=.1,cursorShadow:L=!0,clickPulse:E=!0,noiseAmount:R=0,distortion:C=0,intro:P=!0,lightMode:T=!1,opacity:D=1,maxDevicePixelRatio:I=2,className:F="",style:B})=>{let N=(0,o.useRef)(null),O=(0,o.useRef)(null),_=(0,o.useRef)(null),[z,U]=(0,o.useState)(0),H={origin:r[e]||r["top-center"],color:(e=>{let t=String(e||"").trim(),o=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(o){let e=3===o[1].length?o[1].replace(/./g,e=>e+e):o[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}let r=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);return r?[r[1],r[2],r[3]].map(e=>n(parseFloat(e)/255,0,1)):null})(u)||[1,1,1],speed:Math.max(0,h),spread:Math.max(.001,f),length:Math.max(.01,c),density:n(d,.1,6),tilt:n(m,-90,90)*Math.PI/180,sharpness:n(p,0,1),glow:Math.max(0,g),haze:n(v,0,1),atmosphere:n(x,0,1),intensity:Math.max(0,w),pulsating:y,fade:Math.max(.01,S),saturation:Math.max(0,b),follow:A,influence:n(M,0,1),cursorShadow:L,clickPulse:E,noise:n(R,0,1),distortion:C,intro:P,light:T,opacity:n(D,0,1),maxRatio:n(I,.5,3)},V=(0,o.useRef)(H);return V.current=H,(0,o.useEffect)(()=>{_.current?.()}),(0,o.useEffect)(()=>{let e=N.current,t=O.current;if(!e||!t)return;let o=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),r=o?(e=>{let t=l(e,e.VERTEX_SHADER,i),o=l(e,e.FRAGMENT_SHADER,a),r=t&&o?e.createProgram():null;if(!t||!o||!r)return t&&e.deleteShader(t),o&&e.deleteShader(o),null;if(e.attachShader(r,t),e.attachShader(r,o),e.linkProgram(r),e.deleteShader(t),e.deleteShader(o),!e.getProgramParameter(r,e.LINK_STATUS))return console.error(e.getProgramInfoLog(r)),e.deleteProgram(r),null;let n={},s=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<s;t++){let o=e.getActiveUniform(r,t);o&&(n[o.name.replace(/\[0\]$/,"")]=e.getUniformLocation(r,o.name))}return{program:r,uniforms:n}})(o):null;if(!o||!r)return;let u=window.matchMedia("(prefers-reduced-motion: reduce)").matches,h=o.createVertexArray(),f={width:1,height:1,ratio:1},c={x:.5,y:.5,inside:!1,seen:!1},d={x:.5,y:.5},m={x:.5,y:.5,presence:0},p=[],g=new Float32Array(16),v=0,x=V.current.intro&&!u&&0===z?0:1,w=0,y=0,S=!0,b="hidden"!==document.visibilityState,A=!1,M=!1,L=()=>{M=!0,R()},E=i=>{if(w=0,M){let o,r,i,a,l,s,u,h;M=!1,o=V.current,i=Math.max(1,(r=e.getBoundingClientRect()).width),a=Math.max(1,r.height),l=Math.max(n(.35+.3*(o.density*(.35+.65*o.sharpness)),.5,2),+(o.noise>0)),s=Math.min(window.devicePixelRatio||1,o.maxRatio,l,Math.sqrt(24e5/(i*a))),u=Math.max(1,Math.round(i*s)),h=Math.max(1,Math.round(a*s)),(t.width!==u||t.height!==h)&&(t.width=u,t.height=h),f.width=i,f.height=a,f.ratio=u/i}if(A)return;let a=V.current,l=n((i-y)/1e3||0,0,.05);y=Math.max(y,i),v+=l*a.speed*(u?.35:1),x<1&&(x=Math.min(1,x+l/1.8));let L=1-Math.exp(-l/.2),R=a.follow&&c.seen?c.x:.5,C=a.follow&&c.seen?c.y:.5;d.x+=(R-d.x)*L,d.y+=(C-d.y)*L;let P=1-Math.exp(-l/.08);m.x+=(c.x-m.x)*P,m.y+=(c.y-m.y)*P;let T=c.inside&&a.cursorShadow&&!u;m.presence+=(!!T-m.presence)*(1-Math.exp(-l/(T?.25:.5)));for(let e=p.length-1;e>=0;e--)p[e].age+=l,p[e].age>=2&&p.splice(e,1);g.fill(0),p.forEach((e,t)=>{let o=e.age;g[4*t]=.05+1.05*o,g[4*t+1]=.14+.14*o,g[4*t+2]=.9*s(o/.15)*(1-s(o/2))});let D=f.width,I=f.height,F=a.origin.anchor[0]*D,B=a.origin.anchor[1]*I,N=Math.cos(a.tilt),O=Math.sin(a.tilt),_=a.origin.dir[0]*N-a.origin.dir[1]*O,z=a.origin.dir[0]*O+a.origin.dir[1]*N;if(a.follow&&a.influence>0){let e=d.x*D-F,t=d.y*I-B,o=Math.hypot(e,t)||1,r=_+(e/o-_)*a.influence,i=z+(t/o-z)*a.influence,n=Math.hypot(r,i)||1;_=r/n,z=i/n}let U=1-Math.pow(1-x,3);o.viewport(0,0,t.width,t.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.useProgram(r.program),o.bindVertexArray(h);let H=r.uniforms;o.uniform2f(H.uResolution,t.width,t.height),o.uniform1f(H.uScale,f.ratio),o.uniform1f(H.uTime,v),o.uniform2f(H.uSource,F,B),o.uniform2f(H.uAim,_,z),o.uniform1f(H.uReach,Math.max(D,I)),o.uniform3f(H.uColor,a.color[0],a.color[1],a.color[2]),o.uniform1f(H.uSpread,a.spread),o.uniform1f(H.uLength,a.length),o.uniform1f(H.uFade,a.fade),o.uniform1f(H.uSaturation,a.saturation),o.uniform1f(H.uPulsating,+!!a.pulsating),o.uniform1f(H.uNoise,a.noise),o.uniform1f(H.uDistortion,a.distortion),o.uniform1f(H.uDensity,a.density),o.uniform1f(H.uSharpness,a.sharpness),o.uniform1f(H.uGlow,a.glow),o.uniform1f(H.uHaze,a.haze),o.uniform1f(H.uAtmosphere,a.atmosphere),o.uniform1f(H.uIntensity,a.intensity),o.uniform4f(H.uShadow,m.x*D,m.y*I,m.presence,16),o.uniform4fv(H.uPulses,g),o.uniform2f(H.uIntro,2.6*U,s(x/.5)),o.uniform1f(H.uLight,+!!a.light),o.uniform1f(H.uOpacity,a.opacity),o.drawArrays(o.TRIANGLES,0,3);let k=Math.abs(d.x-R)>1e-4||Math.abs(d.y-C)>1e-4||m.presence>.001&&Math.abs(m.x-c.x)+Math.abs(m.y-c.y)>1e-4||Math.abs(!!T-m.presence)>.001||p.length>0;(a.speed>0||x<1||k)&&S&&b&&(w=requestAnimationFrame(E))},R=()=>{!w&&!A&&S&&b&&(y=performance.now(),w=requestAnimationFrame(E))};_.current=()=>{L(),R()};let C=t=>{let o=e.getBoundingClientRect();return{x:(t.clientX-o.left)/Math.max(1,o.width),y:(t.clientY-o.top)/Math.max(1,o.height),inside:t.clientX>=o.left&&t.clientX<=o.right&&t.clientY>=o.top&&t.clientY<=o.bottom}},P=e=>{let t=C(e);!c.inside&&t.inside&&(m.x=t.x,m.y=t.y),c.x=t.x,c.y=t.y,c.inside=t.inside,c.seen=!0,R()},T=e=>{let t=V.current;C(e).inside&&t.clickPulse&&!u&&(p.push({age:0}),p.length>4&&p.shift(),R())},D=()=>{c.inside=!1,R()},I=e=>{"mouse"!==e.pointerType&&D()};window.addEventListener("pointermove",P,{passive:!0}),window.addEventListener("pointerdown",T,{passive:!0}),window.addEventListener("pointerup",I,{passive:!0}),window.addEventListener("pointercancel",I,{passive:!0}),document.documentElement.addEventListener("pointerleave",D);let F=e=>{e.preventDefault(),A=!0,cancelAnimationFrame(w),w=0},B=()=>U(e=>e+1);t.addEventListener("webglcontextlost",F),t.addEventListener("webglcontextrestored",B);let H=new ResizeObserver(()=>{L(),R()});H.observe(e);let k=new IntersectionObserver(e=>{S=e.some(e=>e.isIntersecting),R()});k.observe(e);let G=()=>{b="hidden"!==document.visibilityState,R()};return document.addEventListener("visibilitychange",G),L(),R(),()=>{cancelAnimationFrame(w),_.current=null,H.disconnect(),k.disconnect(),window.removeEventListener("pointermove",P),window.removeEventListener("pointerdown",T),window.removeEventListener("pointerup",I),window.removeEventListener("pointercancel",I),document.documentElement.removeEventListener("pointerleave",D),document.removeEventListener("visibilitychange",G),t.removeEventListener("webglcontextlost",F),t.removeEventListener("webglcontextrestored",B),o.isContextLost()||(o.deleteVertexArray(h),o.deleteProgram(r.program))}},[z]),(0,t.jsx)("div",{ref:N,className:`pointer-events-none relative h-full w-full overflow-hidden ${F}`.trim(),style:B,children:(0,t.jsx)("canvas",{ref:O,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})}])},7595,function(e){e.n(e.i(39504))}]);
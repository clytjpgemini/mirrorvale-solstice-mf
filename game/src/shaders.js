// Custom GLSL shaders: continuous silky river water, Rayleigh/Mie atmospheric sky,
// volumetric golden sunbeams, and translucent amber-glass Crystal Sky-Bridge deck.
import * as THREE from '../vendor/three.module.min.js';

export function createSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-0.62, 0.44, 0.65).normalize() },
      uTopColor: { value: new THREE.Color(0.16, 0.42, 0.78) },
      uHorizonColor: { value: new THREE.Color(0.91, 0.84, 0.72) },
      uGlowColor: { value: new THREE.Color(1, 0.82, 0.52) },
      uTime: { value: 0 }, uSunsetAmt: { value: 0 },
    },
    vertexShader: `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 uSunDir,uTopColor,uHorizonColor,uGlowColor;uniform float uTime,uSunsetAmt;varying vec3 vD;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=vn(p)*a;p=r*p*2.04+vec2(7.1,3.3);a*=.5;}return v;}
void main(){vec3 d=normalize(vD);float h=clamp(d.y,0.,1.);vec3 s=mix(uHorizonColor,uTopColor,pow(h,.56));
s=mix(s,mix(uHorizonColor,uGlowColor,.42),pow(1.-h,5.2)*.65);
float sd=max(dot(d,normalize(uSunDir)),0.);s+=uGlowColor*(pow(sd,7.)*(.34+uSunsetAmt*.28)+pow(sd,64.)*.45);
s+=mix(vec3(1.,.94,.8),uGlowColor,.35)*smoothstep(.9986,.99945,sd)*1.15;
if(d.y>.03){vec2 uv=d.xz/(d.y+.22)*1.65+vec2(uTime*.004,-uTime*.002);float c=fb(uv),c2=fb(uv*2.1-vec2(uTime*.002,1.7));
vec3 cl=mix(vec3(1.,.97,.93),uGlowColor*1.05,.28+uSunsetAmt*.48+pow(sd,3.)*.3);
vec3 cs=mix(uTopColor*1.35,vec3(.56,.36,.48),uSunsetAmt*.82);
s=mix(s,mix(cs,cl,clamp(smoothstep(.4,.8,c2)*.75+pow(sd,2.)*.35,0.,1.)),smoothstep(.46,.74,c*.72+c2*.28)*smoothstep(.03,.2,d.y)*.62);}
if(uSunsetAmt>.4&&d.y>.28){vec2 sid=floor(d.xz/(d.y+.1)*110.);s+=vec3(.95,.93,1.)*step(.9965,h2(sid))*smoothstep(.28,.68,d.y)*(uSunsetAmt-.35)*.9;}
if(d.y<0.)s=mix(uHorizonColor,uHorizonColor*.58,clamp(-d.y*4.,0.,1.));gl_FragColor=vec4(s,1.);}`,
  });
}

export function createWaterMaterial(terrainHeightTex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(-0.62, 0.44, 0.65).normalize() },
      uSunColor: { value: new THREE.Color(0xffe4b8) }, uSkyColor: { value: new THREE.Color(0x78b2de) },
      uHorizonColor: { value: new THREE.Color(0xe6d4be) }, uShallowColor: { value: new THREE.Color(0x28969e) },
      uDeepColor: { value: new THREE.Color(0x0c4266) }, uHeightMap: { value: terrainHeightTex },
      uTerrainSpan: { value: 920 }, uWaterLevel: { value: 4 },
    },
    vertexShader: `uniform float uTime,uTerrainSpan;varying vec3 vW;varying vec2 vU;
void main(){vec4 wp=modelMatrix*vec4(position,1.);wp.y+=sin(wp.x*.095+wp.z*.04+uTime*1.1)*.08+cos(wp.x*.06-wp.z*.13+uTime*.85)*.05;
vW=wp.xyz;vU=wp.xz/uTerrainSpan+.5;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `uniform float uTime,uWaterLevel;uniform vec3 uSunDir,uSunColor,uSkyColor,uHorizonColor,uShallowColor,uDeepColor;
uniform sampler2D uHeightMap;varying vec3 vW;varying vec2 vU;
vec2 wg(vec2 p,float t){vec2 g=vec2(0.);vec2 d1=normalize(vec2(.86,.51)),d2=normalize(vec2(-.37,.93)),d3=normalize(vec2(.62,-.78)),d4=normalize(vec2(-.91,-.41)),d5=normalize(vec2(.19,.98));
g+=d1*cos(dot(p,d1)*.21+t*1.15)*.075+d2*cos(dot(p,d2)*.37-t*1.42)*.055+d3*cos(dot(p,d3)*.63+t*1.85)*.042+d4*cos(dot(p,d4)*1.11-t*2.18)*.026+d5*cos(dot(p,d5)*1.78+t*2.65)*.016;return g;}
void main(){float gh=texture2D(uHeightMap,clamp(vU,.002,.998)).r*220.-20.;float dp=max(0.,uWaterLevel-gh);if(gh>uWaterLevel+.15)discard;
vec2 g=wg(vW.xz,uTime);vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-vW),L=normalize(uSunDir);
float fr=mix(.14,.88,pow(1.-max(dot(N,V),0.),3.6));vec3 wc=mix(uShallowColor,uDeepColor,1.-exp(-dp*.38));
vec3 rf=mix(uHorizonColor,uSkyColor,pow(clamp(reflect(-V,N).y,0.,1.),.65));vec3 c=mix(wc,rf,fr*.72);
vec3 H=normalize(L+V);c+=uSunColor*(pow(max(dot(N,H),0.),160.)*.65+pow(max(dot(N,H),0.),22.)*.14);
float fn=.5+.5*sin(vW.x*.45+vW.z*.38+uTime*.9)*cos(vW.x*.27-vW.z*.52-uTime*.7);
c=mix(c,vec3(.92,.95,.97),(1.-smoothstep(.08,1.15,dp))*(.45+.55*fn)*.42);
float ds=length(cameraPosition-vW);c=mix(c,uHorizonColor,clamp(1.-exp(-ds*ds*.0000018),0.,.75));
gl_FragColor=vec4(c,clamp(smoothstep(0.,.55,dp)*.94+.06,0.,.95));}`,
  });
}

export function createSunbeamMaterial(opacity = 0.22) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: opacity }, uColorCore: { value: new THREE.Color(0xffdfa0) }, uColorEdge: { value: new THREE.Color(0xdc8824) } },
    vertexShader: `varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uTime,uOpacity;uniform vec3 uColorCore,uColorEdge;varying vec2 vU;varying vec3 vN,vV;
void main(){float ef=pow(abs(dot(vN,normalize(vV))),1.55),af=smoothstep(0.,.08,vU.y)*smoothstep(1.,.88,vU.y);
gl_FragColor=vec4(mix(uColorEdge,uColorCore,ef),ef*af*(.86+.14*sin(vU.y*28.-uTime*3.8))*uOpacity);}`,
  });
}

export function createCrystalDeckMaterial(deckTex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uMap: { value: deckTex }, uTime: { value: 0 }, uActive: { value: 1 } },
    vertexShader: `varying vec2 vU;varying vec3 vW,vN;void main(){vU=uv;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `uniform sampler2D uMap;uniform float uTime,uActive;varying vec2 vU;varying vec3 vW,vN;
void main(){vec3 t=texture2D(uMap,vec2(vU.x,vU.y*7.)).rgb;float ig=smoothstep(.18,.52,dot(t,vec3(.3,.59,.11)));
vec3 lg=t*(.72+.24*uActive)+vec3(.2,.11,.02)*(.5+.5*sin(vU.y*44.-uTime*2.2))*ig*uActive;
float rm=pow(1.-max(dot(vN,normalize(cameraPosition-vW)),0.),3.);
gl_FragColor=vec4(mix(t*.78,lg,ig)+vec3(.45,.28,.08)*rm*.22*uActive,mix(.98,mix(.42,.78,uActive),ig));}`,
  });
}

export function buildTerrainHeightTexture(heightFn, span = 920, res = 192) {
  const data = new Uint8Array(res * res * 4);
  for (let iy = 0; iy < res; iy++) {
    const z = (iy / (res - 1) - 0.5) * span;
    for (let ix = 0; ix < res; ix++) {
      const v = Math.max(0, Math.min(255, Math.round(((heightFn((ix / (res - 1) - 0.5) * span, z) + 20) / 220) * 255)));
      const i = (iy * res + ix) * 4; data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, res, res, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
  return tex;
}

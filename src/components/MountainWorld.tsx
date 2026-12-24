import React, { useEffect, useRef, useState } from 'react';

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 R;
uniform float T;
uniform float S;
uniform vec2 M;
out vec4 O;

float hash(vec2 p){
  p=fract(p*vec2(123.34,456.21));
  p+=dot(p,p+45.32);
  return fract(p.x*p.y);
}

float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  vec2 u=f*f*(3.-2.*f);
  return mix(
    mix(hash(i),hash(i+vec2(1,0)),u.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),
    u.y
  );
}

const mat2 m2=mat2(1.6,1.2,-1.2,1.6);

float terrain(vec2 p,int oct){
  vec2 q=p*.30;
  float a=0.,b=.55;
  for(int i=0;i<8;i++){
    if(i>=oct)break;
    float n=1.-abs(noise(q)*2.-1.);
    a+=b*n*n;
    b*=.5;
    q=m2*q;
  }
  vec2 d=p-vec2(0.,9.2);
  float peak=3.85*exp(-dot(d,d)*.045);
  float ridge=exp(-pow((p.y-10.)*.11,2.));
  float valley=smoothstep(0.,3.5,abs(p.x+sin(p.y*.3)*1.2));
  return a*(.9+1.7*ridge)*mix(.35,1.,valley)+peak-1.1;
}

vec3 sunD;
float sunA;
float groveTint;

vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 nightBase=mix(vec3(.035,.065,.15),vec3(.008,.014,.04),pow(y,.45));
  vec3 groveSky=mix(vec3(.035,.11,.13),vec3(.012,.03,.055),pow(y,.45));
  vec3 night=mix(nightBase,groveSky,groveTint*.55);
  vec3 dawn=mix(vec3(1.0,.58,.30),vec3(.13,.18,.38),pow(y,.38));
  vec3 c=mix(night,dawn,sunA);

  float sd=max(dot(rd,sunD),0.);
  c+=vec3(1.,.78,.45)*pow(sd,350.)*4.2*sunA+vec3(1.,.55,.25)*pow(sd,6.)*.45*sunA;
  c+=vec3(.95,.70,.35)*pow(1.-y,10.)*.12*(1.-sunA);

  vec2 sp=vec2(atan(rd.x,rd.z),rd.y)*170.;
  vec2 id=floor(sp),fr=fract(sp)-.5;
  float h=hash(id);
  float st=step(.985,h)*smoothstep(.10,0.,length(fr))*(.55+.45*sin(T*2.2+h*60.));
  c+=st*vec3(1.,.95,.85)*(1.-sunA*.92)*smoothstep(0.,.18,rd.y)*1.3;

  float band=exp(-pow((rd.y-.35-.08*sin(rd.x*3.+T*.05))*7.,2.))*smoothstep(-.4,.6,rd.x)*(1.-sunA);
  c+=mix(vec3(.95,.72,.3),vec3(.45,.88,.72),groveTint*.5)*band*.07;
  return c;
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  float s=clamp(S,0.,1.);
  sunA=smoothstep(.48,1.,s);
  groveTint=sin(clamp((s-.2)/.4,0.,1.)*3.14159);
  sunD=normalize(vec3(.10,mix(-.09,.13,sunA),1.));

  vec3 ro=vec3(sin(s*3.1)*2.2+M.x*.25, mix(.95,5.0,pow(s,.88)), mix(-9.,2.8,s));
  float g=terrain(ro.xz,5);
  ro.y=max(ro.y,g+.58);

  vec3 ta=vec3(M.x*.9+sin(s*3.1+.8)*.6, mix(2.2,4.15,s)+M.y*.35, 9.5);
  vec3 ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0,1,0))),vv=cross(uu,ww);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+1.55*ww);

  vec3 col=sky(rd);

  // Summit beacon ray near peak (0, 9.2)
  vec3 beaconPos=vec3(0.,3.1,9.2);
  vec3 toBeacon=beaconPos-ro;
  float bProj=max(dot(toBeacon,rd),0.);
  vec3 closest=ro+rd*bProj;
  float bDist=length(closest.xz-beaconPos.xz);
  float beaconRay=exp(-bDist*3.2)*smoothstep(1.2,4.8,closest.y)*(0.18+0.55*sunA);
  col+=vec3(1.0,.82,.42)*beaconRay*.28;

  float t=.05,hit=-1.;
  for(int i=0;i<140;i++){
    vec3 p=ro+rd*t;
    float d=p.y-terrain(p.xz,5);
    if(d<.0018*t){hit=t;break;}
    if(t>75.)break;
    t+=d*.42+.002;
  }

  if(hit>0.){
    vec3 p=ro+rd*hit;
    float e=.003*hit+.008;
    float h0=terrain(p.xz,8);
    vec3 n=normalize(vec3(h0-terrain(p.xz+vec2(e,0),8),e,h0-terrain(p.xz+vec2(0,e),8)));
    float hh=p.y;
    vec3 rock=mix(vec3(.035,.045,.085),vec3(.10,.12,.18),noise(p.xz*4.));
    float snow=smoothstep(.62,.86,n.y+noise(p.xz*6.)*.15)*smoothstep(.6,2.2,hh);
    vec3 alb=mix(rock,vec3(.72,.78,.92),snow);
    vec3 L=normalize(mix(normalize(vec3(-.6,.55,.3)),sunD+vec3(0,.25,0),sunA));
    vec3 lc=mix(mix(vec3(.34,.44,.80)*.55,vec3(.32,.68,.62)*.55,groveTint*.5),vec3(1.25,.78,.48),sunA);
    float dif=max(dot(n,L),0.);
    float sh=1.;
    float st2=.08;
    for(int k=0;k<20;k++){
      vec3 q=p+L*st2;
      float dd=q.y-terrain(q.xz,4);
      sh=min(sh,10.*dd/st2);
      st2+=clamp(dd,.06,.6);
      if(sh<0.||st2>14.)break;
    }
    sh=clamp(sh,0.,1.);
    vec3 amb=mix(vec3(.04,.06,.13),vec3(.20,.16,.20),sunA)*(.55+.45*n.y);
    col=alb*(dif*sh*lc+amb);

    float f=hh*4.2;
    float w=fwidth(f);
    float dl=abs(fract(f+.5)-.5);
    float line=1.-smoothstep(0.,w*1.3,dl);
    float pulse=.28+1.6*pow(.5+.5*sin(hh*1.8-T*1.1),14.);
    vec3 gold=mix(vec3(1.,.70,.28),vec3(.55,.88,.72),groveTint*.45);
    col+=gold*line*pulse*exp(-hit*.055)*(1.-.55*sunA)*.92;

    float sc=hh-1.0;
    col+=gold*.25*exp(-abs(sc)*30.)*exp(-hit*.08)*(1.-sunA);

    vec3 fogNight=mix(vec3(.05,.08,.17),vec3(.05,.12,.14),groveTint*.5);
    vec3 fogc=mix(fogNight,vec3(.85,.55,.38),sunA);
    col=mix(col,fogc,1.-exp(-hit*.038));

    // Multi-band altitude mist
    float mistLow=exp(-max(hh+.25,0.)*2.1)*(1.-exp(-hit*.15));
    float mistMid=exp(-abs(hh-1.5)*2.4)*(1.-exp(-hit*.09))*.35;
    vec3 mistColor=mix(vec3(.12,.18,.30),vec3(1.,.78,.6),sunA);
    col=mix(col,mistColor,(mistLow*.55+mistMid));
  }

  col+=vec3(1.,.6,.3)*pow(max(dot(rd,sunD),0.),5.)*.22*sunA;
  col=1.-exp(-col*1.55);
  col=pow(col,vec3(.92));
  col*=1.-.35*dot(uv,uv);
  col+=(hash(gl_FragCoord.xy+fract(T)*100.)-.5)*.018;
  O=vec4(col,1.);
}`;

export const MountainWorld: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl: WebGL2RenderingContext | null = null;
    let rafId = 0;

    const initPipeline = (): (() => void) | null => {
      try {
        gl = canvas.getContext('webgl2', {
          antialias: false,
          powerPreference: 'high-performance',
        });
      } catch {
        gl = null;
      }

      if (!gl) {
        setHasWebGL(false);
        return null;
      }

      const compileShader = (type: number, source: string) => {
        if (!gl) return null;
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          return null;
        }
        return shader;
      };

      const vs = compileShader(
        gl.VERTEX_SHADER,
        `#version 300 es\nin vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`
      );
      const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

      if (!vs || !fs) {
        setHasWebGL(false);
        return null;
      }

      const prog = gl.createProgram();
      if (!prog) {
        setHasWebGL(false);
        return null;
      }
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);

      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        setHasWebGL(false);
        return null;
      }

      gl.useProgram(prog);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );
      const posLoc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const uR = gl.getUniformLocation(prog, 'R');
      const uT = gl.getUniformLocation(prog, 'T');
      const uS = gl.getUniformLocation(prog, 'S');
      const uM = gl.getUniformLocation(prog, 'M');

      let scale = window.innerWidth <= 900 ? 0.44 : 0.56;
      const resize = () => {
        if (!gl || !canvas) return;
        canvas.width = Math.max(2, Math.round(window.innerWidth * scale));
        canvas.height = Math.max(2, Math.round(window.innerHeight * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();

      let mx = 0;
      let my = 0;
      let smx = 0;
      let smy = 0;
      let smoothScroll = 0;
      const startTime = performance.now();
      let lastTime = startTime;
      let avgDt = 16;
      let slowFrames = 0;

      const onMouseMove = (e: MouseEvent) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = 0.5 - e.clientY / window.innerHeight;
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('resize', resize);

      const render = (now: number) => {
        if (!gl || !canvas || gl.isContextLost()) return;
        const dt = now - lastTime;
        lastTime = now;
        avgDt = avgDt + (dt - avgDt) * 0.1;
        if (avgDt > 36 && scale > 0.3) {
          slowFrames += 1;
          if (slowFrames > 45) {
            scale = Math.max(0.3, scale - 0.08);
            resize();
            slowFrames = 0;
          }
        } else {
          slowFrames = 0;
        }

        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        smoothScroll = reduceMotion
          ? targetScroll
          : smoothScroll + (targetScroll - smoothScroll) * 0.06;
        smx = smx + (mx - smx) * 0.04;
        smy = smy + (my - smy) * 0.04;

        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform1f(uT, reduceMotion ? 0 : (now - startTime) / 1000);
        gl.uniform1f(uS, smoothScroll);
        gl.uniform2f(uM, smx, smy);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', resize);
      };
    };

    let cleanupPipeline = initPipeline();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
    };

    const onContextRestored = () => {
      if (cleanupPipeline) cleanupPipeline();
      cleanupPipeline = initPipeline();
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      if (cleanupPipeline) cleanupPipeline();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }, []);

  return (
    <>
      {hasWebGL ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-0 block h-screen w-screen pointer-events-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(120% 90% at 50% 110%, #3a2a3a 0%, #1C2D5A 35%, #050A18 80%)',
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'radial-gradient(135% 105% at 50% 48%, rgba(5, 10, 24, 0.22) 25%, rgba(3, 6, 16, 0.68) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="grain-overlay fixed -inset-1/2 z-[2] pointer-events-none opacity-[0.05]"
      />
    </>
  );
};

import{c as e,s as t,t as n}from"./jsx-runtime-C3iP858H.js";import{_ as r,a as i,b as a,c as o,d as s,f as c,g as ee,h as te,i as ne,l,m as re,n as u,o as d,p as ie,r as ae,s as oe,t as se,u as ce,v as le,y as ue}from"./App-wUagKUpK.js";var f=e(t(),1),p=n(),m=`
  uniform float uTime; uniform float uKind; uniform float uStretch;
  varying vec3 vN; varying vec3 vV; varying float vFold; varying vec2 vUv;
  vec3 sheet(vec2 p){
    float u = p.x, v = p.y - .5, t = uTime;
    float x = mix(-9.5, 9.5, u) * uStretch;
    float y, z, w;
    if (uKind < .5) {            // front sheet, rises to the right
      y = -6.3 + 4.1 * smoothstep(.34, .95, u) + .34 * sin(u * 6.5 + t * .35);
      w = 2.2 + 1.5 * u;
      z = 1.6;
    } else {                     // back sheet, sweeps up behind the monogram
      y = -7.6 + 8.4 * smoothstep(.36, .9, u) + .35 * sin(u * 5. - t * .3 + 1.);
      w = 2.6 + 1.2 * sin(u * 3.1);
      z = -2.6;
    }
    float a = .55 + .5 * sin(u * 4.2 + t * .25 + uKind * 2.);
    y += v * w * cos(a * .8);
    z += v * w * sin(a) * .8;
    float f = sin(v * 11. + u * 9. + t * .55 + sin(u * 5. + t * .2) * 1.6);
    z += .24 * f + .12 * sin(v * 23. - u * 13. + t * .4);
    y += .07 * f;
    return vec3(x, y, z);
  }
  void main(){
    vec2 p = uv; float e = .004;
    vec3 a = sheet(p), b = sheet(p + vec2(e, 0.)), c = sheet(p + vec2(0., e));
    vN = normalize(normalMatrix * cross(b - a, c - a));
    vec4 mv = modelViewMatrix * vec4(a, 1.);
    vV = normalize(-mv.xyz); vFold = a.z; vUv = uv;
    gl_Position = projectionMatrix * mv;
  }`,de=`
  uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
  varying vec3 vN; varying vec3 vV; varying float vFold; varying vec2 vUv;
  void main(){
    vec3 n = normalize(vN); if (dot(n, vV) < 0.) n = -n;
    vec3 l = normalize(vec3(-.45, .8, .55));
    float d = dot(n, l) * .5 + .5;
    float rim = pow(1. - max(dot(n, vV), 0.), 2.2);
    float s = pow(max(dot(n, normalize(l + vV)), 0.), 26.);
    vec3 hi = mix(uB, uC, smoothstep(.62, .95, vUv.x));
    vec3 lo = mix(uA * .55, uB * .6, smoothstep(.6, 1., vUv.x));
    vec3 col = mix(lo, hi, pow(d, 2.4) * .85);
    col += hi * rim * .35 + vec3(1.) * s * .22;
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
  }`;function h({colors:e,ready:t,onFail:n}){let h=f.useRef(null),g=f.useRef(null),_=f.useRef(t);return _.current=t,f.useEffect(()=>{let t=h.current,f=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,p;try{p=new i({antialias:!0,alpha:!0,powerPreference:`high-performance`})}catch{n?.();return}p.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)),p.toneMapping=7,p.toneMappingExposure=1,t.appendChild(p.domElement);let v=new r,y=new te(30,1,.1,60);y.position.z=14;let b=new ne(p),x=b.fromScene(new ae,.04).texture;v.environment=x;let S=new oe(`#ffffff`,2.4);S.position.set(-4,6,7),v.add(S);let C=[x,b],w=e=>(C.push(e),e),{mark:T,parts:E,sheen:et,edge:tt}=se(w,()=>G()),D=w(new a(1,18,12)),O=new ce(D,w(new ie({toneMapped:!1})),170);O.frustumCulled=!1;let k=new s,nt=new d,A=u([850,640]),rt=()=>{for(let e=0;e<170;e+=1){let t=U*1.15-e*.0085,n=Math.cos(t)*3.2,r=Math.sin(t)*1.5,i=.058*(1-e/170)**1.15*Math.min(1,Math.max(0,W*3-2))+1e-4;k.makeScale(i,i,i),k.setPosition(A.x+n*.848-r*.53,A.y+n*.53+r*.848,-Math.sin(t)*1.15),O.setMatrixAt(e,k),O.setColorAt(e,nt.copy(j).lerp(L.silkB,e/170))}O.instanceMatrix.needsUpdate=!0,O.instanceColor.needsUpdate=!0},j=new d,M=new l,N=new ue;N.moveTo(0,1),[[1,0],[0,-1],[-1,0],[0,1]].forEach(([e,t])=>N.quadraticCurveTo(.1*Math.sign(e||N.currentPoint.x),.1*Math.sign(t||N.currentPoint.y),e,t));let it=w(new o(N,{depth:.12,bevelEnabled:!0,bevelThickness:.08,bevelSize:.03,bevelSegments:2})),at=[`#0065d1`,`#0dc5fa`,`#e3e9ef`].map(e=>w(new re({color:e,roughness:.18,metalness:.25,clearcoat:1,toneMapped:!1})));[[.2,2.6,-2,.2,0],[5.4,2.7,-1,.26,1],[4.6,.1,1.2,.15,2],[.5,-1.5,1,.13,1],[5.9,1.2,.6,.12,0],[2.6,-1.9,1.4,.17,2],[-2.2,2.9,-2.5,.17,2],[3.4,3.1,-2,.13,0],[.9,-2.5,.4,.11,0],[-4.2,3,-3,.15,1]].forEach(([e,t,n,r,i],a)=>{let o=new c(a%2?D:it,at[i]);o.scale.setScalar(a%2?r*.62:r),o.userData={x:e,y:t,z:n,i:a},M.add(o)}),v.add(M);let P=new l;P.add(T,O),v.add(P);let F=w(new ee(1,1,260,90)),I=[0,1].map(e=>{let t=w(new le({vertexShader:m,fragmentShader:de,side:2,uniforms:{uTime:{value:0},uKind:{value:e},uStretch:{value:1},uA:{value:new d},uB:{value:new d},uC:{value:new d}}})),n=new c(F,t);return n.frustumCulled=!1,v.add(n),t}),L={},R=(e,t)=>{Object.entries(e).forEach(([e,t])=>{L[e]=new d(t)}),t&&(z(1),j.copy(L.spark))};function z(e){tt.color.lerp(L.edge,e),j.lerp(L.spark,e),I.forEach(t=>{t.uniforms.uA.value.lerp(L.silkA,e),t.uniforms.uB.value.lerp(L.silkB,e),t.uniforms.uC.value.lerp(L.silkC,e)})}let B={x:0,y:0},V=1,H=1,U=8,W=+!!f,G=()=>{let e=Math.min(1,window.scrollY/window.innerHeight),t=1-(1-W)**4;P.scale.setScalar(V*(.6+.4*t)),P.rotation.y+=(-.2+B.x*.45+Math.sin(U*.55)*.12+e*.7+(1-t)*-1.6-P.rotation.y)*(f?1:.07),P.rotation.x+=(.1+B.y*.22-P.rotation.x)*(f?1:.07),T.position.y=Math.sin(U*.9)*.07;let n=1-t+(f?0:e*e*.7);E.forEach(e=>e.position.copy(e.userData.from).multiplyScalar(n).add(e.userData.home)),E[1].rotation.y=n*9+Math.sin(U*1.1)*.5,E[1].scale.setScalar(1+Math.max(0,Math.sin(U*2.2))*.14),et.value=-4+U*1.5%14,I.forEach(e=>{e.uniforms.uTime.value=U}),rt(),M.children.forEach(n=>{let{x:r,y:i,z:a,i:o}=n.userData,s=.22+(a+3)*.1;n.position.set((r+B.x*-s)*H,i*t+Math.sin(U*.8+o*1.7)*.16+B.y*s+e*(1.5+o*.35),a),n.rotation.set(.2,Math.sin(U*.6+o)*.9,o*.4)}),p.render(v,y)},ot=()=>{let{clientWidth:e,clientHeight:n}=t;if(!e||!n)return;p.setSize(e,n,!1),y.aspect=e/n,y.updateProjectionMatrix();let r=e/n<1.05;H=r?.36:1,M.children.forEach(e=>{e.visible=!r||e.userData.y>1.5});let i=Math.min(1,Math.max(0,(820-n)/260));V=r?Math.min(.72,.1+e/n*.9):Math.min(.88,.34+e/n*.3)*(1-i*.24),P.position.set(r?0:1.75,r?1.95:1.2+i*.36,0),I.forEach(t=>{t.uniforms.uStretch.value=r?.5:Math.max(1,e/n/1.8)}),G()};R(e,!0);let K=new ResizeObserver(ot);K.observe(t);let q=0,J=0,Y=!0,X=e=>{let t=Math.min(.05,(e-J)/1e3||.016);J=e,U+=t,_.current&&(W=Math.min(1,W+t/1.9)),z(1-Math.exp(-t*4)),G(),q=requestAnimationFrame(X)},Z=()=>{cancelAnimationFrame(q),!f&&Y&&!document.hidden&&(J=performance.now(),q=requestAnimationFrame(X))},Q=new IntersectionObserver(([e])=>{Y=e.isIntersecting,Z()});Q.observe(t);let $=e=>{B.x=(e.clientX/window.innerWidth-.5)*2,B.y=(e.clientY/window.innerHeight-.5)*2};return f||window.addEventListener(`pointermove`,$,{passive:!0}),document.addEventListener(`visibilitychange`,Z),g.current=e=>{R(e,f),f&&G()},()=>{cancelAnimationFrame(q),K.disconnect(),Q.disconnect(),window.removeEventListener(`pointermove`,$),document.removeEventListener(`visibilitychange`,Z),C.forEach(e=>e.dispose()),p.dispose(),p.domElement.remove(),g.current=null}},[]),f.useEffect(()=>{g.current?.(e)},[e]),p.jsx(`div`,{className:`hero-scene`,ref:h,"aria-hidden":`true`})}export{h as default};
/* Compute: die Grafikkarte sucht selbst aus, welche Bäume und Grasbüschel in welcher Feinheit gezeichnet werden */
// Listen, K Baumarten: Stufe 0–2 je Art (0 bis 3K-1), Fernbilder 3K, Schatten je Art in zwei Karten (ab 3K+1), Schatten als Fläche 5K+1, Gras 5K+2 und 5K+3, ganz nah 5K+4
const K: u32 = ARTEN;
struct Zahl { n: array<atomic<u32>,64> }
struct Auftrag { v: u32, i: u32, f: u32, b: u32, e: u32 } // passt für drawIndirect und drawIndexedIndirect
struct Liste { start: u32, platz: u32, ecken: u32, erste: u32 }
@group(1) @binding(0) var<storage,read_write> sicht: array<u32>;
@group(1) @binding(1) var<storage,read_write> zahl: Zahl;
@group(1) @binding(2) var<storage,read_write> auftrag: array<Auftrag,64>;
@group(1) @binding(3) var<uniform> liste: array<Liste,64>;
@group(1) @binding(4) var bodH: texture_2d<f32>;
@group(1) @binding(5) var bodF: texture_2d<f32>;
@group(1) @binding(6) var<storage,read_write> halm: array<vec4f>;
fn rein(l: u32, nr: u32) { let k = atomicAdd(&zahl.n[l], 1u); if (k < liste[l].platz) { sicht[liste[l].start+k] = nr; } }
fn sichtbar(p: vec3f, r: f32) -> bool { for (var i = 0; i < 4; i++) { if (dot(F.eb[i].xyz, p) < -r) { return false; } } return true; }
@compute @workgroup_size(64) fn waldC(@builtin(global_invocation_id) g: vec3u) {
  let nr = g.x; if (nr >= u32(F.gras.w)) { return; } let t = baeume[nr]; if (t.w <= 0. || baeume[nr+BMAX].y < 0.) { return; }
  let p = t.xyz-F.kam.xyz; let m = p+vec3f(0,0,t.w*.5); let d = length(m); let r = zuf(t.xyz); let a = art(r); let dj = d*(.88+.24*r.y); let weit = F.wald.y;
  if (d < weit && !(dj > weit*.55 && F.wald.z > 0. && r.x*7.-floor(r.x*7.) < .4*F.wald.z) && sichtbar(m, t.w*.62)) { if (dj < F.grasF.z) { var st = 2u; if (dj < F.grasF.w) { st = 1u; } if (dj < F.grasF.w*.45) { st = 0u; } rein(st*K+a, nr); } else { rein(3u*K, nr); } }
  let anz = i32(F.par.z);
  for (var c = 0; c < anz; c++) { let q = F.sch[c]*vec4f(m,1.); let e = 1.+t.w*.62/(F.schT[c]*F.schT.w); let hinten = c == anz-1 && anz > 1 && F.rueckE.w > 0. && d < 600. && dot(m.xy, vec2f(sin(F.fzg.w),cos(F.fzg.w))) < 0.; /* für die Rückspiegel */ if (hinten || (abs(q.x) < e && abs(q.y) < e && q.z > -.1 && q.z < 1.1)) { if (c == anz-1 && anz > 1) { rein(5u*K+1u, nr); } else { rein(3u*K+1u+u32(c)*K+a, nr); } } }
}
fn gruen(s: vec3f) -> bool { return s.g > s.r*.985 && s.g > s.b*1.10 && s.g > 50. && s.g < 218.; } // Farbe des Luftbilds, 0 bis 255
fn gruenBei(q: vec2i) -> bool { return gruen(pow(textureLoad(bodF, q, 0).rgb, vec3f(1./2.2))*255.); }
@compute @workgroup_size(8,8) fn grasC(@builtin(global_invocation_id) g: vec3u) {
  let N = i32(F.gras.y); if (i32(g.x) >= N || i32(g.y) >= N) { return; } let ring = g.z; let sp = F.gras.x*select(1.,2.,ring==1u); let k = vec2i(g.xy)-N/2; var ba = F.grasB.xy; var ve = F.grasF.xy; if (ring==1u) { ba = F.grasB.zw; ve = vec2f(F.eb[0].w,F.eb[1].w); }
  let w = vec2f(((k+ba)%vec2i(8192)+8192)%8192); let z = hz2(w+.5); let q = (vec2f(k)+z)*sp-ve; let d = length(q); let innen = F.gras.x*F.gras.y*.5*(.82+.16*z.x);
  if (ring==0u) { if (d > innen) { return; } } else { if (d < innen || d > innen*1.9) { return; } }
  let G = 1024.; let tc = vec2f((q.x-F.bk.x)/F.bk.z, -(q.y-F.bk.y)/F.bk.z)*.5*G+.5*G; if (any(tc < vec2f(2.)) || any(tc > vec2f(G-3.))) { return; }
  let c = textureLoad(bodF, vec2i(tc), 0); if (c.a < .5) { return; } let s = pow(c.rgb, vec3f(1./2.2))*255.; if (!gruen(s)) { return; }
  if (s.g > 130.) { let u = max(i32(round(.65*.5*G/F.bk.z)), 1); let o = array<vec2i,4>(vec2i(u,0), vec2i(0,u), vec2i(u,u)*7/10, vec2i(u,-u)*7/10); for (var i = 0; i < 4; i++) { if (all(o[i] == vec2i(0))) { continue; } if (!gruenBei(vec2i(tc)+o[i]) && !gruenBei(vec2i(tc)-o[i])) { return; } } } // helle, schmale Striche sind Parkfelder und Markierungen, kein Gras
  let tf = tc-.5; let b = vec2i(floor(tf)); let f = fract(tf); if (textureLoad(bodF,b,0).a+textureLoad(bodF,b+vec2i(1,0),0).a+textureLoad(bodF,b+vec2i(0,1),0).a+textureLoad(bodF,b+vec2i(1,1),0).a < 3.5) { return; } let h = mix(mix(textureLoad(bodH,b,0).r, textureLoad(bodH,b+vec2i(1,0),0).r, f.x), mix(textureLoad(bodH,b+vec2i(0,1),0).r, textureLoad(bodH,b+vec2i(1,1),0).r, f.x), f.y);
  let p = vec3f(q, h-F.kam.z); if (!sichtbar(p, .5)) { return; } var l = 5u*K+2u+ring; if (ring == 0u && d < innen*.36) { l = 5u*K+4u; } let hoch = rausch(w*sp*.11)*.6+rausch(w*sp*.7)*.4; let ort = q+F.kam.xy; let weiss = schneeMenge(ort, h); if (weiss > .12+.75*z.x) { return; } var wuchs = mix(.045,.15,hoch)*select(.85,1.15,s.g < 100.)*(.7+.6*z.y); wuchs *= (1.-smoothstep(innen*1.35,innen*1.9,d))*(1.-.6*weiss)*(1.+.25*F.wet[2].w-.25*F.wet[2].z);
  let n = atomicAdd(&zahl.n[l], 1u); if (n < liste[l].platz) { let o = (liste[l].start+n)*2u; let cj = jahr(c.rgb, ort); let fa = mix(cj, dot(cj,vec3f(.3,.59,.11))*vec3f(.78,1.22,.42), .30*(1.-max(F.wet[2].y,F.wet[2].z)*.8)); var los = z.x; if (z.x*z.y > .965-.05*F.wet[2].w+.05*F.wet[2].z+.025*F.wet[2].y) { los += select(2., 4., z.x > .984-.05*F.wet[2].w); } halm[o] = vec4f(p, wuchs); halm[o+1u] = vec4f(fa, los); } // los über 2: weisse Blume im Büschel, über 4: gelbe
}
@compute @workgroup_size(1) fn abschluss() { for (var i = 0u; i < 5u*K+5u; i++) { let n = atomicExchange(&zahl.n[i], 0u); auftrag[i] = Auftrag(liste[i].ecken, min(n, liste[i].platz), liste[i].erste, 0u, 0u); } }

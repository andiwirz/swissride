/* Zeichnet Strassen und Bäche von oben als Abstandskarte. r: Abstand zum Strassenrand, g: Abstand zur Markierung, b: Belag (Asphalt .70 bis .86, innerorts .92 bis 1, je höher, desto tiefer ausgefahren) oder Fliessrichtung, a: Abstand zum Ufer */
struct Fenster { c: vec4f, d: vec4f } // Mitte, halbe Breite, Texelgrösse
@group(0) @binding(0) var<uniform> M: Fenster;
struct SV { @builtin(position) o: vec4f, @location(0) q: vec2f, @location(1) @interpolate(flat) b: vec4f, @location(2) @interpolate(flat) k: vec4f, @location(3) @interpolate(flat) l: vec3f, @location(4) @interpolate(flat) f: f32, @location(5) @interpolate(flat) m: u32, @location(6) @interpolate(flat) z: vec4f }
@vertex fn segV(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec4f, @location(2) k: vec4f, @location(3) z: vec4f) -> SV {
  let d = a.zw-a.xy; let l = max(length(d), .001); let t = d/l; let n = vec2f(-t.y, t.x); let e = max(max(b.x,b.y),max(b.z,b.w))+1.55+M.c.w*2.+M.d.x*5.; let f = array<vec2f,6>(vec2f(0,-1),vec2f(1,-1),vec2f(1,1),vec2f(0,-1),vec2f(1,1),vec2f(0,1))[i];
  var o: SV; if ((k.x > 9.5) != (M.d.x > .5)) { return o; }
  if (k.x > 6.5 && k.x < 9.5) { let s = a.w+.3; o.q = (f*vec2f(2.,1.)-vec2f(1.,0.))*s; o.o = vec4f((a.xy+o.q-M.c.xy)/M.c.z, 0., 1.); o.b = b; o.k = vec4f(k.x, a.z, 0., k.w); o.l = vec3f(1.,1.,0.); return o; } o.q = vec2f(mix(-e, l+e, f.x), f.y*e); let w = a.xy+t*o.q.x+n*o.q.y; o.o = vec4f((w-M.c.xy)/M.c.z, 0., 1.); o.b = b; o.k = vec4f(select(k.x, k.x-10., k.x > 9.5), k.yz, md(k.w, 2.)); o.f = md(floor(k.w*.5), 4.); o.m = u32(k.w*.125); o.l = vec3f(l, t); o.z = z; return o;
}
/* Linien auf der Fahrbahn. x: Meter ab dem Rand links der Linie, B: Breite, s: Weg, m: fsBits aus fahrstreifen.js, aussen: Randlinien, mi: Mittellinie als Anteil der Breite vom rechten Rand aus, je: Spuren in Richtung der Linie und dagegen (abLinie in abbiegen.js, 0 = nichts bekannt). Ergebnis: Abstand in eine Linie hinein. Gleiche Rechnung wie fsLage */
fn striche(x0: f32, B: f32, s: f32, m: u32, aussen: bool, mi: f32, je: vec2f) -> f32 {
  let n = f32(m & 7u); let x = select(x0, B-x0, (m & 16u) > 0u); let bahn = (m & 1024u) > 0u; let li = select(.24, .5, bahn); let re = B-select(.24, clamp(B-4.25, .4, 2.5), bahn); let kurz = 1.5-abs(md(s,9.)-1.5); let lang = 3.-abs(md(s,18.)-3.); let rand = 1.-abs(md(s,4.)-1.); var e = -1.;
  if (aussen || bahn) { let h = select(.07, .1, bahn); if ((m & 32u) == 0u) { let a = h-abs(x-li); e = select(a, min(a, rand), (m & 64u) > 0u); } if ((m & 128u) == 0u) { let a = h-abs(x-re); e = max(e, select(a, min(a, rand), (m & 256u) > 0u)); } }
  if ((m & 512u) > 0u) { return e; } if (je.x > .5) { let xm = B*(1.-mi); let z = x-xm; e = max(e, select(.075-abs(z), min(.075-abs(z), kurz), je.x+je.y < 2.5)); let n1 = select(je.y, je.x, z > 0.); if (n1 > 1.5) { let sb = select(xm-.24, re-xm, z > 0.)/n1; e = max(e, min(.075-abs(abs(z)-clamp(round(abs(z)/sb), 1., n1-1.)*sb), kurz)); } return e; } if ((m & 8u) == 0u) { if (n < .5 || (n > 1.5 && n < 2.5)) { return max(e, min(.075-abs(x-B*.5), kurz)); } if (n > 3.5 && md(n, 2.) < .5) { e = max(e, .06-abs(abs(x-B*.5)-.12)); } }
  if (n > 1.5) { let sb = (re-li)/n; let k = clamp(round((x-li)/sb), 1., n-1.); if ((m & 8u) > 0u || abs(k-n*.5) > .1) { e = max(e, min(.075-abs(x-li-k*sb), select(kurz, lang, bahn))); } } return e; }
fn md(a: f32, b: f32) -> f32 { return a-b*floor(a/b); }
@fragment fn segF(v: SV) -> @location(0) vec4f {
  if (v.k.x > 6.5) { // ausgerundete Ecke: ausserhalb des Kreises, zwischen den beiden Berührungspunkten
    let n = v.b.x*v.b.w-v.b.y*v.b.z; let e = vec2f(v.q.x*v.b.w-v.q.y*v.b.z, v.b.x*v.q.y-v.b.y*v.q.x)/n; let d = min(length(v.q)-v.k.y, v.k.y+1.6-max(dot(v.q, v.b.xy), dot(v.q, v.b.zw))/v.k.y); if (min(e.x, e.y) < 0. || d < -1.5) { return vec4f(0.); } return vec4f(clamp(d/3.+.5, 0., 1.), 0., select(0., select(v.k.w, select(.70, .92, v.k.w > .9), v.k.w > .66), d > -M.c.w*2.), 0.); }
  if (v.f > .5) { let s = v.k.y+v.q.x; if ((md(v.f, 2.) > .5 && s < -.4) || (v.f > 1.5 && s > v.k.z+.4)) { return vec4f(0.); } } // Tunnelportal: gerade abgeschnitten, sonst läge Belag am Hang darüber
  // k: Art (0 Hauptstrasse, 1 Strasse, 2 Kiesweg, 3 Fussweg, 4 Bach, 5 Flussrichtung, 6 Bahngleis), Weglänge, Gesamtlänge, innerorts
  let l = v.l.x; let t = clamp(v.q.x/l, 0., 1.); let li = mix(v.b.x, v.b.z, t); let re = mix(v.b.y, v.b.w, t); let d = select(re, li, v.q.y > 0.)-length(vec2f(v.q.x-t*l, v.q.y)); let art = v.k.x; let r = clamp(d/3.+.5, 0., 1.);
  if (art > 5.5) { let s = v.k.y+v.q.x; return vec4f(r, clamp((.05-abs(abs(v.q.y)-.7525*v.k.w))/.8+.5, 0., 1.), select(0., .475, d > -M.c.w*2.), select(0., clamp(min(d+2.5, min(s-6., v.k.z-6.-s))/3.+.5, 0., 1.), M.d.x > .5)); }
  if (art > 3.5) { let w = (atan2(v.l.z, v.l.y)/6.2832+.5)*.39+.01; if (art > 4.5) { return vec4f(0., 0., select(0., w, d > 0.), 0.); } return vec4f(0., 0., select(0., w, d > -M.c.w*2.), r); }
  let s = v.k.y+v.q.x; let c = v.q.y-(li-re)*.5; var m = -1.; if (art < .5) { m = striche(li-v.q.y, li+re, s, v.m, v.k.w < .5, mix(v.z.x, v.z.y, t), v.z.zw); } else if (art > 1.5 && art < 2.5 && v.k.w < .5) { m = min(min(.24-abs(c), s-5.), v.k.z-5.-s); }
  m = min(m, min(v.q.x, l-v.q.x)+.02); /* Rillen: wo die Räder rollen, je 76 cm links und rechts der Mitte jeder Spur */ let B = li+re; let sp = select(select(1., 2., B > 4.6), f32(v.m&7u), (v.m&7u) > 0u && B/f32(max(v.m&7u, 1u)) > 2.3); let sb = B/sp; let ri = 1.-smoothstep(.10, .42, abs(abs(md(li-v.q.y, sb)-sb*.5)-.76)); let b = select(select(.55, .70, v.k.w > .5), select(.70+.16*ri, .92+.08*ri, v.k.w > .5), art < 1.5);
  return vec4f(r, clamp(m/.8+.5, 0., 1.), select(0., b, d > -M.c.w*2.), select(0., clamp(min(d+select(select(1.2, 1.8, art < 1.5), 2.8, art < .5), min(s-6., v.k.z-6.-s))/3.+.5, 0., 1.), M.d.x > .5)); // a bei Brücken: Boden darunter
}
@vertex fn flV(@location(0) p: vec2f) -> @builtin(position) vec4f { return vec4f((p-M.c.xy)/M.c.z, 0., 1.); }
@vertex fn vollV(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(vec2f(f32((i<<1u)&2u), f32(i&2u))*2.-1., 0., 1.); }
@fragment fn flF() -> @location(0) vec4f { return vec4f(0., 0., 0., 1.); }
/* Fahrspuren (spuren.js) von oben. r: niedergedrückt, g: aufgerissen, b: Dreck auf dem Belag, a: Gummi. b: Breite, Weg, Abstand der Stollen */
struct PV { @builtin(position) o: vec4f, @location(0) q: vec2f, @location(1) @interpolate(flat) b: vec4f, @location(2) @interpolate(flat) k: vec4f }
@vertex fn spurV(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec3f, @location(2) k: vec4f) -> PV {
  let d = a.zw-a.xy; let l = max(length(d), .001); let t = d/l; let n = vec2f(-t.y, t.x); let e = max(b.x*.5, M.c.w*.5)+M.c.w; let f = array<vec2f,6>(vec2f(0,-1),vec2f(1,-1),vec2f(1,1),vec2f(0,-1),vec2f(1,1),vec2f(0,1))[i];
  var o: PV; o.q = vec2f(mix(-M.c.w, l+M.c.w, f.x), f.y*e); o.o = vec4f((a.xy+t*o.q.x+n*o.q.y-M.c.xy)/M.c.z, 0., 1.); o.b = vec4f(b, l); o.k = k; return o; }
@fragment fn spurF(v: PV) -> @location(0) vec4f { // schmaler als ein Bildpunkt: dafür schwächer
  let te = M.c.w; let h = v.b.x*.5; let y = abs(v.q.y); let quer = (1.-smoothstep(max(h, te*.5)-te*.6, max(h, te*.5)+te*.6, y))*min(1., v.b.x/te); let s = v.b.y-v.b.w+v.q.x; var st = 1.;
  if (v.b.z > 0. && te < v.b.z*.45) { let u = fract((s+y*.9)/v.b.z); st = mix(.25, 1., smoothstep(.0,.18,u)*(1.-smoothstep(.45,.63,u))); } let rand = smoothstep(.35, 1., y/max(h,.001)); // Stollen als Pfeilmuster, am Rand ein Wulst aus Erde
  return vec4f(v.k.x*st*(1.-.25*rand), v.k.y*(.75+.25*st), v.k.z*st, v.k.w*mix(.72, 1., rand))*quer; } // Gummi: an den Kanten des Reifens am dunkelsten

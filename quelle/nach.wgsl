/* Nachbearbeitung des fertigen Bilds, ab Stufe «Hoch» (bildnach.js). Davor steht die Struktur Bild aus shader.wgsl.
   Das Hauptbild kommt mit mehr als acht Bit: Werte bis 1 sind fertig wie auf dem Bildschirm, darüber steckt, wie viel heller es wirklich war (ueber in shader.wgsl). Die Deckkraft über 1 sagt, wie stark Wasser oder nasser Belag an dieser Stelle spiegelt */
struct Nach { an: vec4f, mass: vec4f } // an: Ecken, Schein, Spiegelungen, Nebel je m; mass: Breite und Höhe des Bilds, Stärke des Scheins, ab welcher Helligkeit etwas scheint (nachts früher)
@group(0) @binding(0) var<uniform> F: Bild;
@group(0) @binding(1) var<uniform> S: Sicht;
@group(0) @binding(2) var<uniform> N: Nach;
@group(0) @binding(3) var glatt: sampler;
@group(0) @binding(4) var tief: texture_depth_multisampled_2d;
@group(0) @binding(5) var bild: texture_2d<f32>;
@group(0) @binding(6) var eck: texture_2d<f32>;
@group(0) @binding(7) var schein: texture_2d<f32>;
struct A { @builtin(position) o: vec4f, @location(0) u: vec2f }
@vertex fn v(@builtin(vertex_index) i: u32) -> A { let q = vec2f(f32((i<<1u)&2u), f32(i&2u)); var a: A; a.o = vec4f(q*2.-1., 0., 1.); a.u = vec2f(q.x, 1.-q.y); return a; }
fn weit(p: vec2i) -> f32 { return .1/max(textureLoad(tief, clamp(p, vec2i(0), vec2i(N.mass.xy)-1), 0), 1e-7); } // Meter in Blickrichtung
fn ort(p: vec2f, z: f32) -> vec3f { let q = p/N.mass.xy*vec2f(2.,-2.)+vec2f(-1.,1.); return (F.ecke[0].xyz+F.ecke[1].xyz*q.x+F.ecke[2].xyz*q.y)*z; }
fn stelle(p: vec2i) -> vec3f { return ort(vec2f(p)+.5, weit(p)); }

/* ---------- Schatten in Ecken und Fugen ----------
   Rund um jeden Punkt zwölf Nachbarn: Wer über die Fläche hinausragt, nimmt ihr Licht vom Himmel weg. Halbe Auflösung, danach geglättet. Ergebnis: Licht, Abstand */
@fragment fn ecken(a: A) -> @location(0) vec4f {
  let p = vec2i(a.o.xy)*2; let z = weit(p); if (z > 420.) { return vec4f(1., min(z,6e4), 0., 1.); } let P = stelle(p);
  let r = stelle(p+vec2i(1,0))-P; let l = P-stelle(p-vec2i(1,0)); let u = stelle(p+vec2i(0,1))-P; let o = P-stelle(p-vec2i(0,1)); let n = normalize(cross(select(l, r, dot(r,r) < dot(l,l)), select(o, u, dot(u,u) < dot(o,o)))); let nn = select(-n, n, dot(n,P) < 0.);
  let R0 = .85+min(z,200.)*.022; let px = min(R0/(z*F.par.w), N.mass.y*.11); let R = px*z*F.par.w; let k = vec2i(a.o.xy)&vec2i(3); let dr = f32((k.x*5+k.y*9+k.x*k.y*3)&15)/16.; var s = 0.;
  for (var i = 0; i < 12; i++) { let w = (f32(i)+dr)*2.399; let d = px*(f32(i)+.35+.6*dr)/12.; let q = stelle(p+vec2i(vec2f(cos(w),sin(w))*max(d,1.5)))-P; let q2 = dot(q,q); let h = dot(q,nn)/sqrt(q2+1e-6); s += max(h-.07-.0006*z, 0.)*max(1.-q2/(R*R), 0.); }
  return vec4f(clamp(1.-max(s-.35,0.)*.40, 0., 1.), z, 0., 1.);
}
@fragment fn eckenGlatt(a: A) -> @location(0) vec4f { // genau ein Muster (4 × 4) breit, nur über gleich weit entfernte Punkte
  let p = vec2i(a.o.xy); let m = vec2i(textureDimensions(eck))-1; let c = textureLoad(eck, p, 0); var s = 0.; var g = 0.; for (var y = -2; y < 2; y++) { for (var x = -2; x < 2; x++) { let q = textureLoad(eck, clamp(p+vec2i(x,y), vec2i(0), m), 0); let w = max(1.-abs(q.g-c.g)/(.05*c.g+.05), 0.)+.0001; s += q.r*w; g += w; } } return vec4f(s/g, c.g, 0., 1.);
}

/* ---------- Lichtschein ---------- Alles über Weiss wird in fünf Schritten verkleinert, dann von klein nach gross zusammengezählt */
fn hell(u: vec2f) -> vec3f { let q = max(textureSampleLevel(bild, glatt, u, 0.).rgb, vec3f(0.)); let l = pow(min(q, vec3f(1.)), vec3f(2.2)); let e = min(exp2(max(q-1., vec3f(0.))*4.)-1., vec3f(14.))+l*smoothstep(N.mass.w, N.mass.w+.4, max(l.r,max(l.g,l.b))); return e/(1.+.12*max(e.r,max(e.g,e.b))); }
@fragment fn hellste(a: A) -> @location(0) vec4f { let d = 1./N.mass.xy; return vec4f((hell(a.u+d*vec2f(-1.,-1.))+hell(a.u+d*vec2f(1.,-1.))+hell(a.u+d*vec2f(-1.,1.))+hell(a.u+d*vec2f(1.,1.)))*.25, 1.); }
@fragment fn klein(a: A) -> @location(0) vec4f { let d = 1./vec2f(textureDimensions(bild)); var s = textureSampleLevel(bild, glatt, a.u, 0.).rgb*4.; for (var i = 0; i < 4; i++) { s += textureSampleLevel(bild, glatt, a.u+d*(vec2f(f32(i&1), f32(i>>1))*2.-1.), 0.).rgb*3.; } return vec4f(s/16., 1.); }
@fragment fn gross(a: A) -> @location(0) vec4f { let d = .5/vec2f(textureDimensions(bild)); var s = vec3f(0.); for (var i = 0; i < 4; i++) { s += textureSampleLevel(bild, glatt, a.u+d*(vec2f(f32(i&1), f32(i>>1))*2.-1.)*2., 0.).rgb; } return vec4f(s*.25, .8); }

/* ---------- Zusammensetzen ---------- */
fn hz(p: vec2f) -> f32 { var q = fract(p.xyx*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
fn rausch(p: vec2f) -> f32 { let i = floor(p); var f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2f(1,0)),f.x),mix(hz(i+vec2f(0,1)),hz(i+vec2f(1,1)),f.x),f.y); }
fn aufSchirm(p: vec3f) -> vec3f { let c = S.vp*vec4f(p,1.); return vec3f((c.xy/c.w*vec2f(.5,-.5)+.5)*N.mass.xy, c.w); } // Bildpunkt und Meter in Blickrichtung
/* Spiegelungen: vom Wasser aus dem gespiegelten Blick nachgehen, bis er im Bild auf etwas trifft. Was nicht im Bild ist, kann sich nicht spiegeln: Dort bleibt der Himmel, den schon das Hauptbild gerechnet hat */
fn spiegelung(c: vec3f, px: vec2i, st: f32) -> vec3f {
  let P = stelle(px); let V = normalize(P); let d0 = length(P); let w = P.xy+F.kam.xy; let t = F.kam.w; let e = d0*F.par.w/max(-V.z,.03);
  let we = vec2f(rausch(w*1.9+vec2f(t*.8,0.))-.5, rausch(w*1.9+vec2f(31.,t*.7))-.5)*(1.-smoothstep(.15,.9,e))+vec2f(rausch(w*.31+vec2f(t*.2,9.))-.5, rausch(w*.31+vec2f(47.,t*.17))-.5)*.5*(1.-smoothstep(1.,6.,e)); let n = normalize(vec3f(we*.035, 1.)); var R = reflect(V, n); R.z = max(R.z, .004);
  var a = 0.; var b = .25+d0*.012; let dr = hz(vec2f(px)); b *= .7+.6*dr; var da = false;
  for (var i = 0; i < 34; i++) { let q = aufSchirm(P+R*b); if (q.z < .1 || any(q.xy < vec2f(0.)) || any(q.xy > N.mass.xy)) { return c; } let z = weit(vec2i(q.xy)); if (q.z > z*1.0008 && q.z-z < (b-a)*1.6+.3 && z < 9e4) { da = true; break; } a = b; b *= 1.42; if (b > 9e4) { break; } }
  if (!da) { b = 5e4; let q = aufSchirm(P+R*b); if (q.z < .1 || any(q.xy < vec2f(0.)) || any(q.xy > N.mass.xy) || weit(vec2i(q.xy)) < 9e4) { return c; } } // freier Himmel, der im Bild ist: von dort nehmen, samt Wolken
  for (var i = 0; da && i < 6; i++) { let m = (a+b)*.5; let q = aufSchirm(P+R*m); if (q.z > weit(vec2i(q.xy))*1.0004) { b = m; } else { a = m; } }
  let q = aufSchirm(P+R*b); let u = q.xy/N.mass.xy; let rand = smoothstep(0.,.06,u.x)*smoothstep(0.,.06,1.-u.x)*smoothstep(0.,.05,u.y); let h = min(textureSampleLevel(bild, glatt, u, 0.).rgb, vec3f(1.4)); let k = clamp(st,0.,1.)*rand; let dunkel = clamp((1.1-N.mass.w)/.72, 0., 1.);
  return pow(pow(max(c,vec3f(0.)),vec3f(2.2))*(1.-k*(1.-dunkel))+pow(max(h,vec3f(0.)),vec3f(2.2))*.94*k, vec3f(1./2.2)); // c enthält schon das Spiegelbild des Himmels und wird darum ersetzt. Nachts ist der Himmel schwarz: dort nur dazuzählen, sonst verschwindet der Lichtkegel der Scheinwerfer
}
@fragment fn fertig(a: A) -> @location(0) vec4f {
  let p = vec2i(a.o.xy); let b = textureLoad(bild, p, 0); var c = select(b.rgb, vec3f(0.), (bitcast<vec3u>(b.rgb) & vec3u(0x7f800000u)) == vec3u(0x7f800000u)); /* keine Zahl: gäbe Weiss */ if (N.an.z > .5 && b.a > 1.012) { c = spiegelung(c, p, b.a-1.); }
  if (N.an.x > .5) { let z = weit(p); if (z < 420.) { let g = a.o.xy*.5-.5; let i = floor(g); let f = g-i; let m = vec2i(textureDimensions(eck))-1; var s = 0.; var w = 0.; for (var k = 0; k < 4; k++) { let o = vec2f(f32(k&1), f32(k>>1)); let q = textureLoad(eck, clamp(vec2i(i+o), vec2i(0), m), 0); let l = mix(1.-f, f, o); let v = (l.x*l.y+.02)*(max(1.-abs(q.g-z)/(.06*z+.04), 0.)+.0005); s += q.r*v; w += v; }
      let fern = (1.-smoothstep(120.,420.,z))*exp(-z*N.an.w); /* Gras verdeckt sich überall selbst und würde sonst nur dunkel */ let he = dot(min(c,vec3f(1.)), vec3f(.3,.59,.11)); c *= mix(1., s/w, fern*mix(1., .55, smoothstep(.45,.95,he))*(1.-.68*smoothstep(1.02,1.25,c.g/max(max(c.r,c.b*1.1),.01)))); } }
  c = min(c, vec3f(1.)); if (N.an.y > .5) { let s = textureSampleLevel(schein, glatt, a.u, 0.).rgb; c = 1.-(1.-c)*exp(-s*N.mass.z); }
  return vec4f(c+(hz(a.o.xy+fract(F.kam.w)*61.)-.5)/255., 1.); // etwas Rauschen gegen Streifen im Himmel
}

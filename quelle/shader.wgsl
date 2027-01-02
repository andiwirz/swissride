struct Bild { kam: vec4f, sonne: vec4f, sonnF: vec4f, ambO: vec4f, ambU: vec4f, merc: vec4f, sch: array<mat4x4f,3>, schT: vec4f, par: vec4f, fzg: vec4f, fzg2: vec4f, bk: vec4f, gras: vec4f, grasB: vec4i, grasF: vec4f, eb: array<vec4f,4>, wald: vec4f, zen: vec4f, hor: vec4f, ecke: array<vec4f,3>, weg: array<vec4f,3>, lat: array<vec4f,12>, fleck: array<vec4f,8>, spur: array<vec4f,2>, tun: array<vec4f,3>, wet: array<vec4f,6>, wis: array<vec4f,7>, rueck: array<vec4f,9>, rueckE: vec4f, kab: array<vec4f,2> }
struct Sicht { vp: mat4x4f, blick: vec4f }
struct Stufe { fen: vec4f, bits: vec4u } // fen: Kamera in Kacheln (mod 8), Fensterecke relativ zur Kamera
struct Haus { a: vec4f, b: vec4f, wand: vec4f, trim: vec4f }
struct Ding { m: mat4x4f }
@group(0) @binding(0) var<uniform> F: Bild;
@group(0) @binding(1) var<uniform> S: Sicht;
@group(0) @binding(2) var glatt: sampler;
@group(0) @binding(3) var luft: texture_2d_array<f32>;
@group(0) @binding(4) var<uniform> stufen: array<Stufe,9>;
@group(0) @binding(5) var<storage,read> haus: array<Haus>;
@group(0) @binding(6) var<storage,read> orte: array<vec4f>;
@group(0) @binding(7) var<storage,read> baeume: array<vec4f>;
@group(0) @binding(8) var blattT: texture_2d_array<f32>; // Blätter und Rinde, dann Fernbilder (FERN), Wiese (WIESE), Tafeln (TAFEL), Heckenlaub (HLAUB)
@group(0) @binding(9) var<storage,read> dinge: array<Ding>;
@group(0) @binding(10) var laub: sampler;
@group(0) @binding(11) var wegT: texture_2d_array<f32>;
@group(0) @binding(12) var umT: texture_2d_array<f32>;
@group(0) @binding(14) var figT: texture_2d_array<f32>; // Haut und Kleider des fremden Charakters
@group(0) @binding(13) var<storage,read> halmF: array<vec4f>; // Grashalme: je Form Mitte und Spitze, Länge 1
@group(0) @binding(15) var spurT: texture_2d_array<f32>; // Fahrspuren von oben: niedergedrückt, aufgerissen, Dreck auf dem Belag
/* Wetter und Jahreszeit (wetter.js). F.wet: 0 Wolken, Regen, Flocken, Dichte des Nebels; 1 Nebel unten und oben, Schneegrenze, Neuschnee; 2 Schnee auf der Strasse, Herbst, kahl, Frühling; 3 Farbe des Nebels, Wind; 4 Tempo der Kamera, Meter im Tunnel; 5 Fahrzeuglicht, Nässe, wie stark Bäume schwanken, Höhenkarte gültig.
   Schnee: wie viel an einer Stelle liegt, 0 bis 1. Am Rand der Schneegrenze Flecken. w: Ort in Metern, z: Höhe */
fn schneeMenge(w: vec2f, z: f32) -> f32 { if (F.wet[1].w <= 0. && z < F.wet[1].z-230.) { return 0.; } let k = max(smoothstep(-130., 170., z-F.wet[1].z+(rausch(w*.013)-.5)*170.), F.wet[1].w); return smoothstep(0., .22, k*1.22-rausch(w*.5)*.62-rausch(w*2.7)*.38); }
fn schneeStrasse(w: vec2f, z: f32, innen: f32) -> f32 { let h = z-F.wet[1].z; if (F.wet[1].w <= 0. && F.wet[2].x <= 0. && h < -230.) { return 0.; } let k = max(max(F.wet[2].x, .6*smoothstep(650., 1100., h)), max(smoothstep(-130., 170., h), F.wet[1].w)*.8*(1.-smoothstep(.02,.50,innen))); return smoothstep(0., .25, k*1.25-rausch(w*.8)*.6-rausch(w*3.1)*.4); } // innen: Meter ab Fahrbahnrand. Geräumte Strassen bleiben am Rand weiss
fn schneeFarbe(w: vec2f, e: f32) -> vec3f { let nah = 1.-smoothstep(.008,.05,e); return vec3f(.79,.83,.89)*(.94+.08*rausch(w*.31)+.06*(rausch(w*2.3)-.5)+.09*(rausch(w*19.)-.5)*nah)+vec3f(.55)*step(.9988,hz(floor(w*85.)))*nah*F.sonne.w; }
// Luftbild nach Jahreszeit: Es ist im Sommer aufgenommen. Dunkles Grün gilt als Wald, helles als Wiese
fn jahr(c: vec3f, w: vec2f) -> vec3f { if (F.wet[2].y+F.wet[2].z+F.wet[2].w <= 0.) { return c; } let l = dot(c, vec3f(.3,.59,.11)); let gr = smoothstep(1., 1.14, c.g/max(max(c.r,c.b*1.1),.002)); let wald = gr*(1.-smoothstep(.024,.052,l)); let fl = rausch(w*.07)*.55+rausch(w*.29)*.45;
  var a = mix(c, l*mix(vec3f(1.75,.78,.26), vec3f(1.65,1.08,.28), fl), F.wet[2].y*wald*.72*smoothstep(.28,.60,fl)); a = mix(a, l*vec3f(1.20,1.02,.46), F.wet[2].y*(gr-wald)*.35); a = mix(a, l*vec3f(1.16,1.,.70), F.wet[2].z*gr*.75); return mix(a, l*vec3f(.84,1.26,.34), F.wet[2].w*(gr-wald)*.42); }
@group(0) @binding(17) var rueckT: texture_2d_array<f32>; // Rückspiegel (spiegel.js): links, innen, rechts
@group(1) @binding(0) var schT: texture_depth_2d_array;
@group(1) @binding(1) var schS: sampler_comparison;
@group(1) @binding(3) var cockT: texture_2d<f32>; // Cockpit (cockpit.js)
@group(1) @binding(4) var<uniform> cockE: array<vec4f,4>; // Ecken ab Kamera, w: Helligkeit
@group(1) @binding(2) var hoeheT: texture_2d<f32>; // nur für Regen und Schnee: Höhe von Boden, Dächern und Brücken von oben
/* Nebel als Schicht mit weichen Rändern: Dichte zwischen zwei Höhen aufsummiert. nbF: Dicke der Schicht unterhalb von z */
fn nbW(z: f32) -> f32 { let x = z/14.; return 14.*(max(x,0.)+log(1.+exp(-abs(x)))); }
fn nbF(z: f32, o: f32) -> f32 { return nbW(z-F.wet[1].x)-nbW(z-o); }
var<private> nbHell: f32 = 1.; var<private> nbWeit: f32 = 0.; // Licht auf dem Nebelmeer und Entfernung bis zu seiner Oberfläche, setzt nebel()
fn wogen(p: vec2f, t: f32) -> f32 { let q = vec2f(p.x*.8+p.y*.6, p.y*.8-p.x*.6)*vec2f(.00052,.00080)+F.kam.w*.0006; let r = q+.55*vec2f(rausch(q*1.7+9.), rausch(q*1.7+31.)); let m = 1.-smoothstep(5000.,16000.,t); let f = 1.-smoothstep(1200.,5000.,t); return rausch(r)*.62+mix(.5, rausch(r*2.9+5.), m)*.26+mix(.5, rausch(r*8.3), f)*.12; } // Oberfläche des Nebelmeers: grosse, weiche Wogen
fn nebel(v: vec3f, d: f32) -> f32 { // welcher Anteil dahinter noch zu sehen ist. v: Blickrichtung
  nbHell = 1.; nbWeit = 0.; let ro = F.wet[0].w; if (ro <= 0.) { return 1.; } let z0 = F.kam.z; var o = F.wet[1].y; let dz = v.z*d;
  if (z0 > o+8. && v.z < -.0005) { let t = (o-z0)/v.z; if (t < d) { let q = F.kam.xy+v.xy*t; let a = wogen(q, t); let b = wogen(q+F.sonne.xy*160., t); o += (a-.5)*95.; nbHell = clamp(.95+((a-b)*1.5+(a-.5)*.30)*(1.-.75*smoothstep(9000.,40000.,t)), .70, 1.10); nbWeit = t; } }
  var m = 0.; if (abs(dz) < 1.) { m = nbF(z0+dz*.5+.5, o)-nbF(z0+dz*.5-.5, o); } else { m = (nbF(z0+dz, o)-nbF(z0, o))/dz; } return exp(-max(m,0.)*ro*d);
}
fn lichtTag() -> f32 { return max(F.par.x, F.wet[5].x); } // so hell wirken Autolampen: nachts, bei Regen, Schneefall und Nebel
fn nebelSonne(z: f32) -> f32 { if (F.wet[0].w <= 0.) { return 1.; } let o = F.wet[1].y; return exp(-F.wet[0].w*max(o-F.wet[1].x-nbF(z, o), 0.)/max(F.sonne.z, .25)); } // so viel Sonne kommt durch die Schicht bis auf diese Höhe

fn md(a: f32, b: f32) -> f32 { return a-b*floor(a/b); }
fn hz(p: vec2f) -> f32 { var q = fract(p.xyx*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
fn hz2(p: vec2f) -> vec2f { var q = fract(p.xyx*vec3f(.1031,.1030,.0973)); q += dot(q, q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
fn rausch(p: vec2f) -> f32 { let i = floor(p); var f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2f(1,0)),f.x),mix(hz(i+vec2f(0,1)),hz(i+vec2f(1,1)),f.x),f.y); }

/* Luftbild: neun Auflösungsstufen rund um die Kamera, jede ein umlaufendes Fenster von 8 x 8 Kacheln */
fn foto(p: vec2f, dx: vec2f, dy: vec2f) -> vec3f {
  let ab = F.merc.y+2.*F.merc.z*p.y; let q = vec2f(p.x*F.merc.x, -(p.y*F.merc.y+p.y*p.y*F.merc.z+p.y*p.y*p.y*F.merc.w));
  let qx = vec2f(dx.x*F.merc.x, -dx.y*ab); let qy = vec2f(dy.x*F.merc.x, -dy.y*ab); let gross = max(length(qx), length(qy))*256.; let klein = abs(qx.x*qy.y-qx.y*qy.x)*65536./max(gross,1e-6);
  var l = i32(clamp(floor(log2(max(max(klein, gross/F.ecke[0].w),1e-5))+.25), 0., 8.));
  for (; l < 9; l++) { let s = exp2(-f32(l)); let r = q*s; let fe = stufen[l].fen; let w = r-fe.zw;
    if (all(w >= vec2f(0.)) && all(w < vec2f(8.))) { let k = vec2u(vec2i(floor(fe.xy+r)+16.) & vec2i(7)); let nr = k.y*8u+k.x; if (((stufen[l].bits[nr/32u] >> (nr%32u)) & 1u) == 1u) { return textureSampleGrad(luft, glatt, (fe.xy+r)*.125, l, qx*s*.125, qy*s*.125).rgb; } } }
  return vec3f(.13,.17,.08);
}
/* Flecken (eigenhaus.js): Rechtecke, in denen das Luftbild von einer Stelle daneben kommt, zum Beispiel statt eines mitfotografierten Schattens die Wiese nebenan. Dort wächst dann auch Gras */
fn luftbild(p: vec2f, dx: vec2f, dy: vec2f) -> vec3f { var c = foto(p, dx, dy); for (var i = 0; i < 8; i += 2) { let f = F.fleck[i]; if (f.z <= 0.) { break; } let g = F.fleck[i+1]; let r = p-f.xy; let l = f.zw-abs(vec2f(r.x*g.x-r.y*g.y, r.x*g.y+r.y*g.x)); let t = smoothstep(-.15,.45,min(l.x,l.y)); if (t > 0.) { c = mix(c, foto(p+g.zw, dx, dy), t); } } return c; }
/* Tunnel (tunnel.js): Karte von oben. x: Meter innerhalb des Rands, y: Boden, z: Decke, w: Meter bis ans Tageslicht, vor dem Portal negativ */
@group(0) @binding(16) var tunT: texture_2d_array<f32>;
var<private> tuD: f32; // so tief im Tunnel liegt der gezeichnete Punkt, 0: im Freien. Setzt schatten(), danach richtet sich licht()
fn tunnelKarte(p: vec2f) -> vec4f { for (var l = 0; l < 2; l++) { let w = F.tun[l]; let q = (p-w.xy)/w.z; if (w.w > .5 && all(abs(q) < vec2f(.985))) { return textureSampleLevel(tunT, glatt, q*vec2f(.5,-.5)+.5, l, 0.); } } return vec4f(-9.,0.,0.,0.); }
fn tuSchnitt(p: vec3f) -> bool { let t = tunnelKarte(p.xy); if (t.x < 0.) { return false; } let h = p.z-F.tun[2].x; return h > t.y-select(1.2, .45, t.w < 0.) && h < t.z+.28; } // hier hat das Gelände ein Loch
fn tunnelLicht(n: vec3f) -> vec3f { return vec3f(1.,.90,.74)*(.26+.09*n.z); }
fn schatten(p: vec3f, n: vec3f) -> f32 { tuD = 0.; if (F.tun[0].w > .5) { let t = tunnelKarte(p.xy); let h = p.z-F.tun[2].x; if (t.x > -.4 && t.w > 0. && h < t.z+.2 && h > t.y-1.) { tuD = t.w+.001; if (t.w > 9.) { return 0.; } } } return schattenK(p, n); }
fn schattenK(p: vec3f, n: vec3f) -> f32 { return schattenR(p, n)*nebelSonne(p.z+F.kam.z)*wolkenSchatten(p); }
fn wolkenSchatten(p: vec3f) -> f32 { // dieselben Wolken wie am Himmel (himF), der Sonne entlang auf den Boden geworfen
  let q = F.wet[0].x; if (F.wald.w < 1.5 || q > .9 || q < -.9 || F.sonne.z < .03) { return 1.; } let u = (F.kam.xy+p.xy)*.00012+F.sonne.xy/(F.sonne.z+.06)*.95*(1.-p.z*.000126)+F.kam.w*.0014; var s = 0.; var a = .55; var v = u*1.1; for (var i = 0; i < 4; i++) { s += a*rausch(v); v = v*2.03+vec2f(17.,9.); a *= .5; } return 1.-.68*smoothstep(.50-.44*q,.68-.34*q,s)*smoothstep(.03,.2,F.sonne.z);
}
fn schattenR(p: vec3f, n: vec3f) -> f32 {
  let anz = i32(F.par.z);
  for (var c = 0; c < anz; c++) { let te = F.schT[c]; let q = F.sch[c]*vec4f(p+n*te*1.6, 1.); let m = max(abs(q.x),abs(q.y));
    if (m < .985 && q.z < 1.) { let uv = q.xy*vec2f(.5,-.5)+.5; let t = .9/f32(textureDimensions(schT).x); var s = 0.;
      for (var i = 0; i < 4; i++) { let o = vec2f(f32(i&1)-.5, f32(i>>1)-.5)*1.5*t; s += textureSampleCompareLevel(schT, schS, uv+o, c, q.z); } s *= .25;
      if (c == anz-1) { s = mix(s, 1., smoothstep(.8,.985,m)); } return s; } }
  return 1.;
}
fn himmel(d: vec3f) -> vec3f {
  let h = max(d.z, 0.); var c = mix(F.hor.rgb, F.zen.rgb, pow(clamp(h*1.1,0.,1.),.72)); let s = max(dot(d, F.sonne.xyz), 0.);
  c += F.sonnF.rgb*(pow(s,8.)*.08+pow(s,64.)*.13)*F.sonne.w; if (d.z < 0.) { c = mix(c, vec3f(.20,.24,.17)*(F.ambO.g+.2), smoothstep(0.,-.1,d.z)); } return c;
}
fn licht(n: vec3f, sh: f32) -> vec3f { var a = mix(F.ambU.rgb, F.ambO.rgb, n.z*.5+.5); if (tuD > 0.) { let t = exp(-tuD*.16); a = a*t+tunnelLicht(n)*(1.-t); } return a+F.sonnF.rgb*max(dot(n,F.sonne.xyz),0.)*sh; }
fn ueber(c: vec3f) -> vec3f { return .25*log2(1.+max(c-1.5, vec3f(0.))); } // was heller als Weiss ist, für den Lichtschein (nach.wgsl). In Bildern mit acht Bit fällt es weg
fn kurve(c0: vec3f) -> vec3f { let k = .66; let u = max(c0-k, vec3f(0.)); let c = max(min(c0, vec3f(k))+(1.-k)*(1.-exp(-u/(1.-k))), vec3f(0.)); let g = mix(c*12.92, 1.055*pow(max(c,vec3f(1e-5)), vec3f(1./2.4))-.055, step(vec3f(.0031308), c)); return mix(g, g*g*(3.-2.*g), .28)+ueber(c0); } // weiche Lichter, dann sRGB
fn dunst(p: vec3f) -> vec4f { // rgb: Zuschlag, a: Rest der eigenen Farbe
  let d0 = length(p); let v = p/max(d0,.001); let d = max(d0-max(F.wet[4].w, tuD), 0.); // im Tunnel ist keiner
  let t = nebel(v, d); if (d*F.hor.w < .00134 && t > .999) { return vec4f(0.,0.,0.,1.); } let luftF = mix(F.hor.rgb, himmel(vec3f(v.xy, max(v.z,.02))), .35)*.96; let f = 1.-exp(-pow(d*F.hor.w, 1.15)*exp(-max(p.z,0.)*.00035)); if (t > .999) { return vec4f(luftF*f, 1.-f); }
  let g = 1.-exp(-pow(nbWeit*F.hor.w, 1.15)); return vec4f(luftF*f*t+(F.wet[3].rgb*nbHell*(1.-g)+luftF*g)*(1.-t), (1.-f)*t);
}
var<private> spK: f32 = 0.; // wie stark diese Stelle spiegelt (Wasser, nasser Belag), geht als Deckkraft über 1 an die Nachbearbeitung
fn auge() -> f32 { return select(1.+S.blick.x, 1., S.blick.w > .5); } // wie sich das Auge gerade an die Helligkeit gewöhnt (bnBelichtung)
fn gueltig(c: vec3f) -> vec3f { return select(c, vec3f(0.), (bitcast<vec3u>(c) & vec3u(0x7f800000u)) == vec3u(0x7f800000u)); } // unendlich oder keine Zahl: sonst einzelne weisse Punkte an dunklen Kanten. Über die Bits, weil Vergleiche wegoptimiert werden dürfen
fn bunt(c0: vec3f) -> vec4f { let c = gueltig(c0); return vec4f(kurve(max(mix(vec3f(dot(c, vec3f(.3,.59,.11))), c, 1.16), vec3f(0.))*auge()), 1.+spK); }
fn fertig(c: vec3f, p: vec3f) -> vec4f { let d = dunst(p); return bunt(c*d.a+d.rgb); }

/* ---------- Gelände ---------- */
struct GV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) feld: f32 } // feld: 1 = eigener Boden vor einem Tunnelportal
@vertex fn gelV(@location(0) p: vec3f, @location(1) n: vec4f, @builtin(instance_index) i: u32) -> GV { var a: GV; a.p = p+orte[i].xyz; a.o = S.vp*vec4f(a.p,1.); a.n = n.xyz; a.feld = n.w; return a; }
fn korn(w: vec2f, d: f32, steil: f32) -> f32 { let e = d*F.par.w/max(steil,.12); return (rausch(w*3.1)-.5)*.34*(1.-smoothstep(.1,.4,e))+(rausch(w*17.)-.5)*.55*(1.-smoothstep(.02,.07,e))+(hz(floor(w*70.))-.5)*.45*(1.-smoothstep(.006,.02,e)); }
/* Strassen und Wasser */
fn wegKarte(p: vec2f, fuss: f32) -> vec4f { for (var l = 0; l < 3; l++) { let w = F.weg[l]; let q = (p-w.xy)/w.z; if (w.w > .5 && all(abs(q) < vec2f(.985)) && (l == 2 || fuss < w.z*.004)) { return textureSampleLevel(wegT, laub, q*vec2f(.5,-.5)+.5, l, 0.); } } return vec4f(0.); }
fn deckKarte(p: vec2f, fuss: f32) -> vec4f { for (var l = 0; l < 3; l++) { let w = F.weg[l]; let q = (p-w.xy)/w.z; if (w.w > .5 && all(abs(q) < vec2f(.985)) && (l == 2 || fuss < w.z*.004)) { return textureSampleLevel(wegT, laub, q*vec2f(.5,-.5)+.5, l+3, 0.); } } return vec4f(0.); }
/* Fahrspuren (spuren.js) */
fn spurKarte(p: vec2f, fuss: f32) -> vec4f { for (var l = 0; l < 2; l++) { let w = F.spur[l]; let q = (p-w.xy)/w.z; let r = max(abs(q.x),abs(q.y)); if (w.w > .5 && r < .985 && (l == 1 || fuss < w.z*.004)) { var s = textureSampleLevel(spurT, laub, q*vec2f(.5,-.5)+.5, l, 0.); if (l == 1) { s *= 1.-smoothstep(.75,.98,r); } return s; } } return vec4f(0.); }
fn spurHalm(p: vec2f) -> f32 { for (var l = 0; l < 2; l++) { let w = F.spur[l]; let q = (p-w.xy)/w.z; if (w.w > .5 && all(abs(q) < vec2f(.98))) { let s = textureLoad(spurT, vec2i((q*vec2f(.5,-.5)+.5)*1024.), l, 0); return clamp(s.r*.8+s.g*1.3, 0., 1.); } } return 0.; } // wie stark ein Halm am Boden liegt
fn erdton(w: vec2f, e: f32) -> vec3f { let nah = 1.-smoothstep(.02,.10,e); return vec3f(.104,.074,.049)*(.72+.5*rausch(w*1.9)+.5*(rausch(w*13.)-.5)*(1.-smoothstep(.06,.25,e))+.55*(rausch(w*41.)-.5)*nah)*mix(1.,.55,F.ecke[2].w); }
fn asphalt(w: vec2f, e: f32) -> vec3f {
  let gr = rausch(w*.21)*.55+rausch(w*.9)*.45; var c = vec3f(.172,.173,.180)*(.80+.42*gr); 
  c *= 1.+.20*(rausch(w*37.)-.5)*(1.-smoothstep(.008,.03,e))+.16*(rausch(w*6.)-.5)*(1.-smoothstep(.05,.2,e))+.6*(hz(floor(w*85.))-.5)*(1.-smoothstep(.005,.016,e));
  let riss = abs(rausch(w*.9+rausch(w*3.7)*.55)-.5); return c*(1.-.24*(1.-smoothstep(.002,.006+e*.35,riss))*(1.-smoothstep(.01,.035,e))*smoothstep(.60,.72,rausch(w*.05+3.)));
}
/* Strasse aus der Nähe: ausgefahrene Rillen, vergossene Risse, Flicken und Schachtdeckel. Alles erfunden, gleicher Ort gleiches Bild. Je Feld höchstens ein Flicken und ein Deckel; ob dort wirklich Fahrbahn ist, sagt die Strassenkarte an seiner Mitte */
var<private> rille: f32 = 0.; // für naesse: In den Rillen bleibt das Wasser stehen
fn rissLage(w: vec2f) -> f32 { return rausch(w*.21+vec2f(rausch(w*.8),rausch(w*.8+17.))*.22)-.5; } // null auf dem Riss; durch die Steigung geteilt gibt das Meter, sonst wäre er mal 3, mal 40 cm breit
fn strassenDetail(s0: vec3f, g: vec4f, p: vec2f, w: vec2f, e: f32) -> vec3f {
  if (F.ecke[1].w < .5) { return s0; } var s = s0; rille = clamp(select((g.b-.70)/.16, (g.b-.92)/.08, g.b > .9), 0., 1.); let alt = rausch(w*.013+5.); // wie alt der Belag hier ist
  s *= 1.-rille*(.07+.13*alt)*(.7+.6*rausch(w*vec2f(1.1,1.3)))*(1.-smoothstep(.12,.5,e)); if (e > .16) { return s; } let nah = 1.-smoothstep(.06,.16,e);
  { let zone = smoothstep(.50,.58,rausch(w*.041+21.))*smoothstep(.35,.6,alt+.15); if (zone > 0.) { let r0 = rissLage(w); let gr = vec2f(rissLage(w+vec2f(.03,0.))-r0, rissLage(w+vec2f(0.,.03))-r0)/.03; let r = abs(r0)/max(length(gr),.05); s *= 1.-.50*(1.-smoothstep(.014,.022+e*.6,r))*min(1.,.05/(.022+e*.6))*zone*nah*step(.09,length(gr)); } // mit Bitumen vergossen, 3 bis 4 cm breit
    if (e < .03) { let v = w*3.1+vec2f(rausch(w*7.),rausch(w*7.+9.))*.5; let i = floor(v); let f = v-i; var d1 = 9.; var d2 = 9.; for (var k = 0; k < 9; k++) { let o = vec2f(f32(k%3)-1., f32(k/3)-1.); let l = length(o+hz2(i+o)-f); if (l < d1) { d2 = d1; d1 = l; } else if (l < d2) { d2 = l; } } let netz = smoothstep(.60,.72,rausch(w*.19+40.))*smoothstep(.2,.8,rille+.25*alt); s *= 1.-.42*(1.-smoothstep(.02,.05+e*3.,d2-d1))*netz*(1.-smoothstep(.012,.03,e)); } } // Netzrisse, wo die Räder rollen
  { let z = floor(w/11.); let h = hz2(z+3.7); let h2 = hz2(z+91.3); if (h2.x < .8) { let m = (z+.35+.30*h)*11.; let q = w-m; if (dot(q,q) < 14.) { let c = p-q; let g0 = wegKarte(c, 0.); let r0 = (g0.r-.5)*3.; if (g0.b > .66 && r0 > .35 && r0 < 1.25) { let gr = vec2f(wegKarte(c+vec2f(.4,0.),0.).r-wegKarte(c-vec2f(.4,0.),0.).r, wegKarte(c+vec2f(0.,.4),0.).r-wegKarte(c-vec2f(0.,.4),0.).r); if (length(gr) > .12) {
    let n = normalize(gr); let a = vec2f(dot(q,vec2f(-n.y,n.x)), dot(q,n)); let quer = h2.y > .6; let hal = select(vec2f(1.+2.6*h.x, .35+.35*h.y), vec2f(.32+.25*h.x, 2.6), quer); let d = min(hal.x-abs(a.x), hal.y-abs(a.y))+(rausch(w*5.)-.5)*.03; let aa = e*.6+.004; let in_ = smoothstep(-aa, aa, d); let ton = mix(.66, 1.16, step(.62, fract(h2.x*37.)))*(.94+.12*rausch(w*2.7)); s = mix(s, s0*ton, in_*.92*nah); s *= 1.-.52*(1.-smoothstep(.012,.022+aa,abs(d)))*nah; } } } } }
  if (e < .07) { let z = floor(w/9.); let h = hz2(z+51.); let innen = g.b > .9; if (hz(z+7.) < select(.10,.80,innen)) { let m = (z+.1+.8*h)*9.; let q = w-m; let r = length(q); if (r < .56) { let g0 = wegKarte(p-q, 0.); if (g0.b > .66 && (g0.r-.5)*3. > .8 && (g0.g-.5)*.8 < -.2) {
    let aa = e*.6+.003; let k = 1.-smoothstep(.02,.07,e); let wi = h.x*6.28; let u = vec2f(q.x*cos(wi)+q.y*sin(wi), q.y*cos(wi)-q.x*sin(wi)); let kranz = 1.-smoothstep(.50,.54+aa,r+(rausch(w*9.)-.5)*.03); s = mix(s, s0*.74, kranz*.8*k); let eisen = vec3f(.115,.110,.105)*(.85+.4*rausch(w*21.)); // rundum frischer Belag, Rahmen, Deckel mit Noppen
    let v = abs(fract(u*13.)-.5); let nop = smoothstep(.16+aa*9.,.30,max(v.x,v.y)*step(r,.285))*(1.-smoothstep(.010,.03,e)); var d = eisen*(.80+.55*nop); d = mix(d, eisen*1.35, smoothstep(.318-aa,.318+aa,r)*(1.-smoothstep(.375-aa,.375+aa,r))); d *= 1.-.75*(1.-smoothstep(.005,.010+aa,abs(r-.312))); d = mix(d, vec3f(.20,.195,.185), .35*rausch(w*3.+9.)); s = mix(s, d, (1.-smoothstep(.375-aa,.375+aa,r))*k); } } } }
  return s;
}
fn welle(q: vec2f) -> f32 { return rausch(q*1.7)*.6+rausch(q*4.3+9.)*.3+rausch(q*9.1)*.12; }
fn wellen(w: vec2f, di: vec2f, tempo: f32) -> vec3f { // Neigung und Höhe, zwei versetzte Phasen gegen sichtbares Springen
  var s = vec3f(0.); for (var i = 0; i < 2; i++) { let ph = fract(F.kam.w*.32+f32(i)*.5); let q = w-di*tempo*(ph-.5)*3.1+f32(i)*17.; let a = welle(q); let e = .05; s += vec3f(welle(q+vec2f(e,0.))-a, welle(q+vec2f(0.,e))-a, a*e)/e*(1.-abs(ph*2.-1.)); } return s;
}
// Das Luftbild zeigt auch die Brücken und legt sie flach auf den Boden oder ins Wasser. Unter einer Brücke darum die Farbe von nebenan nehmen
fn ohneBruecke(c: vec3f, p: vec2f, fuss: f32, nass: bool) -> vec3f {
  let m = smoothstep(.12, .55, deckKarte(p, fuss).a); if (m < .01) { return c; } var s = vec3f(0.); var g = 0.; // weicher Übergang über gut einen Meter
  for (var r = 0; r < 7; r++) { let R = array<f32,7>(2.2,3.4,5.,7.5,12.,22.,42.)[r]; for (var i = 0; i < 12; i++) { let w = (f32(i)+.5*f32(r&1))*.5236+.3; let q = p+R*vec2f(cos(w),sin(w)); let frei = 1.-smoothstep(.02, .2, deckKarte(q, fuss).a); if (frei <= 0.) { continue; } let k = wegKarte(q, fuss); let gl = frei*select(1., .02, (k.a > .5) != nass)*select(1., .02, k.r > .4)/(R*R*R*R); s += foto(q, vec2f(R*.3,0.), vec2f(0.,R*.3))*gl; g += gl; } if (g*R*R*R*R > 30.) { break; } } // Nahes zählt weit mehr, damit Böschung zu Böschung und Schatten zu Schatten passt
  if (g <= 0.) { return c; } return mix(c, s/g, m);
}
fn schotter(w: vec2f, e: f32) -> vec3f { // Bahnschotter: kantige Steine, vom Bremsstaub bräunlich
  let nah = 1.-smoothstep(.012,.05,e); let z = floor(w*17.+rausch(w*9.)*1.3); let stein = hz(z)*.6+rausch(w*38.)*.4; return vec3f(.200,.182,.165)*(.82+.30*rausch(w*.7))*mix(1., .50+stein*1.0, nah)*(1.+.22*(rausch(w*5.)-.5)*(1.-smoothstep(.05,.2,e)));
}
struct Grund { c: vec3f, cov: f32, w: f32, wd: f32, di: vec2f, fall: f32 }
fn belag(c0: vec3f, g: vec4f, p: vec2f, w: vec2f, e: f32, n: vec3f) -> Grund {
  var o: Grund; o.c = c0; o.cov = 0.; o.w = 0.; o.wd = (g.a-.5)*3.; let aa = e*.6+.004; var rd = (g.r-.5)*3.;
  if (g.r > .02) { let fest = g.b > .66; let bahn = g.b > .43 && g.b < .52; if (!fest) { rd += .12+(rausch(w*2.3)-.5)*.30; } let cov = smoothstep(-aa, aa, rd)*select(1., smoothstep(.72,.88,n.z), bahn); if (cov > 0.) { var s = c0; let f2 = foto(p, vec2f(2.4,0.), vec2f(0.,2.4)); let hell = clamp(dot(f2, vec3f(.3,.59,.11)), .09, .30); let m = (g.g-.5)*.8;
      if (fest) { s = strassenDetail(asphalt(w, e)*mix(1., hell/.19, .38), g, p, w, e); s *= 1.-.22*(1.-smoothstep(.05,.55,rd));
        if (g.b > .9) { let k = 1.-smoothstep(.13-aa, .13+aa, rd); let fuge = smoothstep(.0,.02+e*.5,abs(fract((w.x+w.y)*.7)-.5)); s = mix(s, vec3f(.36,.355,.34)*(.8+.25*rausch(w*7.))*mix(1.,.72+.28*fuge,1.-smoothstep(.02,.06,e)), k*(1.-smoothstep(.10,.35,e))); s *= 1.-.35*(1.-smoothstep(0.,.05+aa,abs(rd-.17)))*(1.-smoothstep(.02,.08,e)); }
        s = mix(s, vec3f(.62,.62,.60), smoothstep(-aa, aa, m)*(.55+.4*rausch(w*3.)*(.6+.4*rausch(w*23.)))); }
      else if (bahn) { s = schotter(w, e); s = mix(s, vec3f(.30,.29,.28), smoothstep(-aa,aa,m)*.6); }
      else { let st = rausch(w*24.)*.5+rausch(w*53.)*.5; s = mix(vec3f(.27,.245,.20), f2, .35)*(.86+.3*rausch(w*.8))*(1.+(st-.5)*.75*(1.-smoothstep(.01,.05,e))); let gm = smoothstep(-.10,.10, m+(rausch(w*3.1)-.5)*.3)*.85*smoothstep(1.03,1.16,c0.g/max(max(c0.r,c0.b*1.12),.002)); s = mix(s, mix(vec3f(.075,.12,.035), c0, .4)*(.8+.4*rausch(w*9.)), gm); }
      o.c = mix(c0, s, cov); o.cov = cov; } }
  if (g.a > .02) { let nass = smoothstep(-.8,.05,o.wd)*(1.-o.cov); o.c *= 1.-.38*nass; o.w = smoothstep(-aa, aa, o.wd)*(1.-o.cov); if (g.b > .005 && g.b < .42) { let a = ((g.b-.01)/.39-.5)*6.2832; o.di = vec2f(cos(a), sin(a)); } let quer = select(length(n.xy), abs(dot(n.xy, vec2f(-o.di.y,o.di.x))), length(o.di) > .5); o.fall = abs(dot(n.xy,o.di)); o.w *= 1.-smoothstep(.20,.36,quer); }
  return o;
}
fn wasser(gr: Grund, p: vec3f, n: vec3f, w: vec2f, e: f32, sh: f32) -> vec3f {
  let V = normalize(p); let steil = gr.fall; let tempo = clamp(.35+steil*9., .35, 2.4); let nah = 1.-smoothstep(.04,.22,e); var we = vec3f(0.); if (nah > 0.) { we = wellen(w, gr.di, tempo)*nah; }
  let staerke = .055+.10*clamp(steil*4.,0.,1.); let N = normalize(vec3f(-we.xy*staerke, 1.)); var R = reflect(V, N); R.z = abs(R.z); let fr = .025+.975*pow(1.-max(-dot(V,N),0.), 5.); let tief = smoothstep(0., 1.3, gr.wd);
  let grund = mix(gr.c*1.15, vec3f(.030,.058,.046), .25+.55*tief); let schaum = smoothstep(.50, .78, we.z)*smoothstep(.04,.22,steil)*.75;
  let li = licht(vec3f(0.,0.,1.), sh); let ufer = mix(vec3f(.07,.10,.05)*F.ambO.g, himmel(R), smoothstep(.03,.32,R.z)); let gl = pow(max(dot(R,F.sonne.xyz),0.), 220.)*5.*sh*F.sonne.w;
  spK = fr*(1.-schaum)*gr.w;
  return mix(grund*li*.84, vec3f(.72)*li*.8, schaum)*(1.-fr)+ufer*fr*(.45+.55*sh)+F.sonnF.rgb*gl*(1.-schaum);
}
fn unterFahrzeug(p: vec3f) -> f32 { let r = p.xy-F.fzg.xy; let c = cos(F.fzg.w); let s = sin(F.fzg.w); let q = vec2f(r.x*s+r.y*c, r.x*c-r.y*s)/F.fzg2.xy; return 1.-F.fzg2.z*(1.-smoothstep(.35,1.25,length(q)))*(1.-smoothstep(.2,1.6,abs(p.z-F.fzg.z))); }
fn wiesenton(c: vec3f) -> vec3f { return mix(c, dot(c,vec3f(.3,.59,.11))*vec3f(.78,1.22,.42), .30); } // Luftbilder sind oft blass: etwas zum Grasgrün hin
fn wiese(w: vec2f, dx: vec2f, dy: vec2f, e: f32) -> vec3f { // Zeichnung einer Wiese von oben als Faktor; zwei verdrehte Lagen, damit sich nichts sichtbar wiederholt
  let m = mat2x2f(.337,.270,-.270,.337); let a = textureSampleGrad(blattT, glatt, w*.4, WIESE, dx*.4, dy*.4).rgb; let b = textureSampleGrad(blattT, glatt, m*w, WIESE, m*dx, m*dy).rgb;
  return mix(vec3f(1.), mix(a, b, smoothstep(.38,.62,rausch(w*.45)))/WGRAU, .9*(1.-smoothstep(.06,.40,e)));
}
fn ringe(w: vec2f) -> vec2f { var g = vec2f(0.); for (var i = 0; i < 3; i++) { let q = w*2.6+f32(i)*vec2f(7.31,3.17); let z = floor(q); let zeit = F.kam.w*1.5+hz(z+f32(i)*13.)*9.; let h = hz2(z+floor(zeit)*3.7+f32(i)*31.); let t = fract(zeit); let r = q-z-.25-.5*h; let l = length(r); let k = l-t*.42; g += r/max(l,.01)*sin(k*52.)*exp(-abs(k)*20.)*(1.-t)*(1.-smoothstep(.2,.28,l)); } return g; } // Ringe der Regentropfen auf nassem Belag
fn naesse(a: vec3f, p: vec3f, w: vec2f, sh: f32, fest: f32) -> vec3f { // nasse Fahrbahn: dunkler, spiegelt flach betrachtet den Himmel, in Mulden stehen Pfützen
  let k = F.ecke[2].w*fest; if (k < .01) { return a; } let V = normalize(p); let pf = smoothstep(.56,.70, rausch(w*.33)*.62+rausch(w*1.3+7.)*.38+rille*.09); let nah = 1.-smoothstep(8.,60.,length(p)); let N = normalize(vec3f((vec2f(rausch(w*5.1),rausch(w*5.1+31.))-.5)*mix(.10,.012,pf)*nah+ringe(w)*F.wet[0].y*mix(.10,.42,pf)*(1.-smoothstep(4.,22.,length(p))), 1.)); var R = reflect(V,N); R.z = abs(R.z);
  let fr = (.02+.98*pow(1.-max(-dot(V,N),0.), 5.))*mix(.42,.95,pf); let ufer = mix(vec3f(.07,.10,.05)*F.ambO.g, himmel(R), smoothstep(.02,.22,R.z)); let gl = pow(max(dot(R,F.sonne.xyz),0.), 160.)*3.*sh*F.sonne.w;
  spK = fr*k;
  return mix(a, a*mix(.56,.40,pf)*(1.-fr)+ufer*fr*(.5+.5*sh)+F.sonnF.rgb*gl*fr*4., k);
}
@fragment fn gelF(v: GV) -> @location(0) vec4f { return gelC(v); }
@fragment fn gelTF(v: GV) -> @location(0) vec4f { let c = gelC(v); if (tuSchnitt(v.p)) { discard; } return c; } // Kachel mit einem Tunnelportal
fn gelC(v: GV) -> vec4f {
  let dx = dpdx(v.p.xy); let dy = dpdy(v.p.xy); let n = normalize(v.n); let d = length(v.p); let fu = min(length(dx),length(dy)); let g = wegKarte(v.p.xy, fu); var c = ohneBruecke(luftbild(v.p.xy, dx, dy), v.p.xy, fu, g.a > .5);
  let k = korn(v.p.xy+F.kam.xy, d, abs(v.p.z)/d); let gruen = smoothstep(.95,1.10,c.g/max(max(c.r,c.b*1.15),.002)); let dunkel = dot(c, vec3f(.3,.59,.11)); c = jahr(c, v.p.xy+F.kam.xy)*(1.-.22*F.wet[5].y); c = mix(c*(1.+k*.55), wiesenton(c)*(1.+k*.35)*wiese(v.p.xy+F.kam.xy, dx, dy, d*F.par.w/max(abs(v.p.z)/d,.12)), gruen); if (v.feld > .5) { c = vec3f(.24,.235,.225)*(.8+.4*rausch((v.p.xy+F.kam.xy)*2.3)); }
  let e = max(length(dx),length(dy)); let w = v.p.xy+F.kam.xy; let sp = spurKarte(v.p.xy, fu); var nn = normalize(mix(vec3f(0,0,1), n, .75)); let gedr = sp.r+sp.g; // Spuren: Gras liegt flach und glänzt matter, aufgerissen kommt die Erde hervor
  let gummi = vec3f(1.-sp.a*(.62+.30*rausch(w*7.)));
  if (gedr > .01) { let roh = rausch(w*9.)*.6+rausch(w*27.)*.4; c = mix(c, c*mix(vec3f(.66,.60,.50), vec3f(.60,.56,.40), gruen), sp.r); let auf = smoothstep(.10,.50, sp.g*(.45+1.1*roh)); c = mix(c, erdton(w, e), auf*.94);
    if (e < .12) { let q = max(e, .03); let hx = spurKarte(v.p.xy+vec2f(q,0.), fu)-spurKarte(v.p.xy-vec2f(q,0.), fu); let hy = spurKarte(v.p.xy+vec2f(0.,q), fu)-spurKarte(v.p.xy-vec2f(0.,q), fu); let gef = vec2f(hx.r*.035+hx.g*.055, hy.r*.035+hy.g*.055)/(2.*q)*(1.-smoothstep(.04,.12,e)); nn = normalize(nn+vec3f(gef, 0.)+vec3f((vec2f(rausch(w*23.), rausch(w*23.+17.))-.5)*auf*.55*(1.-smoothstep(.02,.08,e)), 0.)); } }
  let wz = v.p.z+F.kam.z; var weiss = schneeMenge(w, wz)*smoothstep(.50,.72,n.z); // Schnee: nicht auf Felsen, aus der Ferne schimmert dunkler Wald durch
  if (weiss > 0.) { weiss *= mix(1., mix(.42, 1., smoothstep(.030,.085,dunkel)), smoothstep(90.,260.,d)); let sf = schneeFarbe(w, e)*mix(vec3f(1.), vec3f(.70,.75,.82), min(sp.r,1.)); c = mix(c, sf, weiss*(1.-.75*smoothstep(.25,.8,sp.g*(.6+.8*rausch(w*9.))))); nn = normalize(nn+vec3f((vec2f(rausch(w*.9),rausch(w*.9+31.))-.5)*.14*weiss*(1.-smoothstep(.05,.3,e)), 0.)); }
  let sh = schattenK(v.p, n); let l = licht(nn, sh)*unterFahrzeug(v.p)+lampe(v.p, nn);
  if (g.r+g.a > .02) { var gr = belag(c, g, v.p.xy, w, e, n); gr.c = mix(gr.c, erdton(w, e)*1.25, sp.b*gr.cov*smoothstep(.12,.55,sp.b*(.5+rausch(w*11.)))*.7)*gummi; var fest = gr.cov*step(.66,g.b);
    if (gr.cov > 0.) { let innen = (g.r-.5)*3.; var ws = select(schneeMenge(w, wz)*select(.92, .35, g.b > .43 && g.b < .52), schneeStrasse(w, wz, innen), g.b > .66); if (ws > 0.) { ws *= 1.-min(sp.r*.45+sp.g*.8, .9); gr.c = mix(gr.c, schneeFarbe(w, e)*vec3f(.90,.91,.93)*mix(vec3f(1.), vec3f(.72,.77,.84), min(sp.r,1.)), ws*gr.cov); fest *= 1.-ws; } }
    var a = naesse(gr.c*l*.84, v.p, w, sh, fest); if (gr.w > 0.) { a = mix(a, wasser(gr, v.p, n, w, e, sh), gr.w); } return fertig(a, v.p); }
  return fertig(c*gummi*l*.84, v.p);
}
/* Karte rund ums Fahrzeug: Farbe und Höhe des Bodens von oben, daraus wächst das Gras */
struct KF { @location(0) c: vec4f, @location(1) h: f32 }
@fragment fn karteF(v: GV) -> KF { return karteF_(v); }
fn karteF_(v: GV) -> KF { var a: KF; let t = F.bk.z*2./1024.; a.c = vec4f(luftbild(v.p.xy, vec2f(t,0.), vec2f(0.,t)), 1.); a.h = v.p.z+F.kam.z; let g = wegKarte(v.p.xy, 0.); if (max(g.r, g.a) > .46) { a.c.a = 0.; } return a; }
@fragment fn karteTF(v: GV) -> KF { if (tuSchnitt(v.p)) { discard; } return karteF_(v); }
@fragment fn karteSperre(v: HV) -> KF { var a: KF; a.c = vec4f(0.); a.h = v.p.z+F.kam.z; return a; }

/* ---------- Häuser und Bauwerke ---------- */
struct HV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) @interpolate(flat) n: vec3f, @location(2) @interpolate(flat) h: u32, @location(3) @interpolate(flat) dach: f32, @location(4) wa: vec2f, @location(5) @interpolate(flat) wb: vec3f, @location(6) @interpolate(flat) wc: vec4f, @location(7) @interpolate(flat) wd: vec3f } // wa: Meter von der Mitte der Wandfläche, Meter unter ihrer Oberkante; wb: Breite der Wandfläche, 1 = schmale Kante, 1 = rechteckig (wandFelder im Arbeiter); wc: Umriss nach oben, Meter unter der Oberkante links, an der Spitze, rechts, dann Lage der Spitze ab Mitte (wandUmriss)
@vertex fn hausV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) h: u32, @builtin(instance_index) i: u32) -> HV { var a: HV; a.wd = vec3f(0.,0.,999.); a.p = p+orte[i].xyz; a.o = S.vp*vec4f(a.p,1.); a.n = n.xyz; a.h = h & 65535u; a.dach = max(f32(h>>31u), select(n.w, 0., (h & 536870912u) > 0u)); /* Streifen, Platten und Stützen tragen ihre Angabe in n.w, Wände dort ihre Lage */ if ((h & 536870912u) > 0u) { a.n.z = 0.; a.wb = vec3f(f32((h>>16u) & 4095u)*.1, f32((h>>30u) & 1u), f32((h>>28u) & 1u)); a.wa = vec2f(n.w*a.wb.x*.5, n.z*100.); let A = u32(round(n.x*32767.)+32767.); let B = u32(round(n.y*32767.)+32767.); let wi = f32(A>>4u)*.00306796158; a.n = vec3f(cos(wi), sin(wi), 0.); let dp = f32((A>>1u) & 7u); a.wc = vec4f(f32(B & 63u)*.25, dp*dp*.25, f32((B>>6u) & 63u)*.25, (f32((B>>12u)*2u+(A & 1u))/31.-.5)*a.wb.x); if (dp > 6.5) { a.wc = vec4f(0.); a.wd = vec3f((f32(B & 31u)/31.-.5)*a.wb.x, (f32((B>>5u) & 31u)/31.-.5)*a.wb.x, f32((B>>10u)*2u+(A & 1u))*.25); } /* ein Anbau verdeckt die Wand von x bis y und ab z Metern unter der Oberkante */ } return a; }
fn farbeAus(k: f32) -> vec3f { return pow(vec3f(floor(k/65536.), md(floor(k/256.),256.), md(k,256.))/255., vec3f(2.2)); }
fn rk(q: vec2f, m: vec2f, h: vec2f, aa: vec2f) -> f32 { let d = abs(q-m)-h; let s = 1.-smoothstep(-aa, aa, d); return s.x*s.y; }
// Vordach oder Flugdach: Unterseite aus Trapezblech oder hellem Holz mit Querträgern, Kante aus Blech
fn vordach(p: vec3f, n: vec3f, typ: f32, saat: f32, mitte: vec2f, e: f32) -> vec3f {
  let holz = typ == 1. || (typ == 0. && md(saat,3.) < 1.); if (n.z < -.3) { let a = md(saat,6.)*.5236; let q = p.xy-mitte; let u = dot(q, vec2f(cos(a),sin(a))); let w = dot(q, vec2f(-sin(a),cos(a))); let nah = 1.-smoothstep(.02,.10,e);
    var c = vec3f(.55,.56,.57)*mix(.92, .80+.22*smoothstep(.12,.30,abs(fract(u/.25)-.5)), nah); if (holz) { c = vec3f(.46,.34,.21)*(.88+.2*hz(vec2f(floor(u/.14),saat)))*mix(1., smoothstep(0.,.10,fract(u/.14))*.25+.75, nah); }
    let t = abs(fract(w/3.6)-.5)*3.6; return c*mix(1., .58, 1.-smoothstep(.10-e*.5,.13+e,t)); }
  let bl = select(select(vec3f(.62,.64,.65), vec3f(.22,.24,.26), md(saat,2.) < 1.), vec3f(.40,.29,.18), holz); return bl*(.93+.07*step(.02,fract(dot(p.xy, vec2f(.7,.7))/1.4)));
}
/* Nachgebaute Häuser (eigenhaus.js): je Stoff eine Zeichnung. u entlang der Wand, y über dem Boden */
fn stoff(p: vec3f, r: vec3f, n: vec3f, V: vec3f, H: Haus, dx: vec3f, dy: vec3f, sh: f32) -> vec3f {
  let art = H.a.z; let w = H.wand.rgb; let t = normalize(vec2f(-n.y,n.x)+1e-5); let u = dot(p.xy-H.b.xy, t); let y = p.z-H.a.x; let flach = abs(n.z) > .5; let r2 = p.xy-H.b.xy; let q = select(vec2f(u,y), vec2f(r2.x*cos(H.b.w)-r2.y*sin(H.b.w), r2.x*sin(H.b.w)+r2.y*cos(H.b.w)).yx, flach); let ay = abs(dx.z)+abs(dy.z)+.0005; let au = abs(dot(dx.xy,t))+abs(dot(dy.xy,t))+.0005;
  var li = licht(n, sh)+lampe(r, n); if (n.z < -.3) { li = F.ambU.rgb*1.5+F.ambO.rgb*.36+lampe(r, n); } // Untersichten bekommen Licht vom hellen Boden
  if (art == 29.) { return foto(r.xy+H.trim.xy*y, dx.xy, dy.xy)*.88*mix(li, licht(vec3f(0,0,1), sh), .45); }
  let R = reflect(V,n); let fr = pow(1.-max(-dot(V,n),0.),4.); let hell = mix(vec3f(.10,.13,.08)*F.ambO.g, himmel(normalize(vec3f(R.xy,max(R.z,.02)))), smoothstep(-.03,.12,R.z+.06*rausch(R.xy*9.))); let gl = F.sonnF.rgb*pow(max(dot(R,F.sonne.xyz),0.),180.)*sh;
  if (art == 22. || art == 30.) { let falte = .72+.20*sin(u*31.+2.*sin(u*7.))+.08*sin(u*83.); var raum = vec3f(.016,.018,.020)+vec3f(.03)*(1.-smoothstep(.0,1.2,y-floor(y/3.)*3.)); if (art == 30.) { raum = w*falte*(li*.52+.02); } return raum+hell*(.09+.8*fr)+gl*1.5+vec3f(1.,.62,.28)*F.par.x*select(.35,.55*falte,art == 30.); }
  var c = w;
  if (art == 20.) { if (flach) { c = w*.5; } else { let x = y/.047; let i = floor(x); let nah = 1.-smoothstep(.010,.034,ay); let st = floor(u/3.9+hz(vec2f(i,3.))*7.); let ton = (.72+.52*hz(vec2f(i,st)))*(.86+.28*rausch(vec2f(u*2.3,i*5.7))); let h = max(ay/.047*.75, .03); // Fugenanteil über die Bildpunktbreite gemittelt, sonst flimmert es
    let fuge = (floor(x+h)*.22+max(fract(x+h)-.78,0.)-floor(x-h)*.22-max(fract(x-h)-.78,0.))/(2.*h); let grob = rausch(vec2f(u*.55, y*2.6))*.5+rausch(vec2f(u*1.7, y*9.))*.5; c = w*mix(1., ton, nah)*(1.-.90*fuge)*1.22*(.80+.40*grob); } }
  if (art == 24.) { c = w*(.86+.2*rausch(q*1.3))*(.96+.08*rausch(q*17.)); if (!flach) { c *= 1.-.22*smoothstep(.5,.85,rausch(vec2f(u*2.6,y*.35))); } }
  if (art == 25.) { let zl = floor((y+3.)/.5); let ve = zl*.618+rausch(vec2f(u*.45,zl*3.7))*.7; let sp = floor(u/1.35+ve); let f = abs(vec2f(fract(u/1.35+ve),fract((y+3.)/.5))-.5); let fu = max(smoothstep(.485-au*.4,.497,f.x), smoothstep(.46-ay,.49,f.y))*select(1.,0.,flach); c = w*(.84+.24*hz(vec2f(sp,zl)))*(.88+.24*rausch(q*9.))*(.93+.14*hz(floor(q*90.))); c = mix(c, vec3f(.05,.05,.045), fu*.85); }
  if (art == 26.) { let f = fract(y/.53); c = w*(1.-.55*(1.-smoothstep(.0,.02+ay,f)))*(.95+.1*rausch(vec2f(u*.6,y*2.))); return c*li+hell*(.13+.45*fr)+gl*.25; }
  if (art == 27.) { let i = floor(y/.145); let f = fract(y/.145); let st = floor(u/2.2); c = w*(.74+.5*hz(vec2f(i,st)))*(.82+.36*rausch(vec2f(u*1.6+i*9.,y*26.)))*mix(1.-.10, mix(.22,1.,smoothstep(.0,.06,f)), 1.-smoothstep(.03,.10,ay)); }
  if (art == 28.) { let f = fract(y/.075); c = w*mix(.72, .30+.95*smoothstep(.05,.85,f), 1.-smoothstep(.02,.07,ay)); return c*li+hell*(.02+.1*fr); }
  if (art == 31.) { c = w*(.72+.34*rausch(p.xy*1.1)+.22*hz(floor(p.xy*38.))); }
  if (art == 32.) { let r = q/vec2f(.60,.40); let rei = floor(r.y); let s = vec2f(r.x+hz(vec2f(rei,5.))*.8, r.y); let f = abs(fract(s)-.5); let e = max(au,.004); let fu = max(smoothstep(.485-e,.50,f.x), smoothstep(.478-e*1.5,.50,f.y))*(1.-smoothstep(.03,.12,e)); c = w*(.88+.20*hz(floor(s)))*(.92+.16*rausch(p.xy*7.))*(1.-.62*fu); }
  if (art == 21.) { return c*li+hell*(.025+.35*fr)+gl*.12; }
  if (art == 23. && n.z < -.5) { let s = (fract((p.xy-H.b.xy)/vec2f(1.9,1.9))-.5)*1.9; let l = 1.-smoothstep(.045,.055+au,length(s)); c = mix(c, vec3f(.25), l*.7); return c*li+vec3f(1.,.72,.40)*F.par.x*(.12+l*2.); }
  return c*li;
}
// Bruchsteinmauer: unregelmässige Steine in Mörtel. Weit weg bleibt der mittlere Ton
fn bruchstein(q: vec2f, w: vec3f, fein: f32) -> vec3f { let r = q/vec2f(.42,.24); let i = floor(r); var a = 9.; var b = 9.; var k = vec2f(0.); for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let c = i+vec2f(f32(x),f32(y)); let d = length(c+.15+.7*hz2(c)-r); if (d < a) { b = a; a = d; k = c; } else if (d < b) { b = d; } } } let ton = hz(k+3.7); return w*mix(1., mix(1.25, .55+.75*ton, smoothstep(.04,.13,b-a)), fein)*mix(vec3f(1.), vec3f(1.08,1.,.86), step(.7,ton)*fein)*(.9+.2*rausch(q*9.)); }
@fragment fn hausF(v: HV) -> @location(0) vec4f { let c = hausC(v); if (F.tun[0].w > .5) { let t = tunnelKarte(v.p.xy); let h = v.p.z-F.tun[2].x; if (t.x > .05 && t.w > -2.4 && h > t.y-.8 && h < select(t.z-.02, t.y+3.8, t.w < 0.)) { discard; } } return c; } // Keller und Portalhäuser ragen nicht in die Röhre
fn hausC(v: HV) -> vec4f {
  let dx = dpdx(v.p); let dy = dpdy(v.p); let V = normalize(v.p); let p = v.p+F.kam.xyz; let uf = F.par.y;
  var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; }
  let H = haus[v.h]; let typ = H.a.z; if (typ >= 20.) { let shs = schatten(v.p, n); var cs = stoff(p, v.p, n, V, H, dx, dy, shs); if (n.z > .3 && typ != 29.) { cs = mix(cs, schneeFarbe(p.xy, length(v.p)*F.par.w)*.88*(licht(n, shs)+lampe(v.p, n)), schneeMenge(p.xy, p.z)*smoothstep(.30,.55,n.z)); } return fertig(cs*(1.-.32*F.wet[5].y*smoothstep(.5,.9,n.z)), v.p); } let saat = H.b.z; let trim = abs(H.trim.rgb); let tr = max(H.a.y,2.); let nSt = max(md(H.a.w,32.),1.); let bis = floor(md(H.a.w,256.)/32.); let zier = u32(H.a.w/256.); /* zierWert in eigenhaus.js: 1 Riegelbau, 2 Sockel aus Bruchstein, 4 Bogengang, 8 Zacken auf den Läden, 16 wenig Fenster, 32 Malerei, 64 Schindeln, 128 Wand bis zum Boden ohne grauen Sockel */ var y = p.z-H.a.x; var mitte = H.b.xy; if (H.a.y <= 0.) { y = md(p.z,2.8); mitte = floor(p.xy/40.)*40.; }
  let sh = schatten(v.p, n); let li = licht(n, sh)+lampe(v.p, n);
  if (n.z > .3) { // Dach: Luftbild mit Ziegelreihen
    var c = foto(v.p.xy, dx.xy, dy.xy); let g = max(length(n.xy),.05); let fall = normalize(n.xy+1e-5); let sl = -p.z/g; let qu = dot(p.xy, vec2f(-fall.y,fall.x)); let w = (abs(dx.z)+abs(dy.z))/g;
    let z = step(n.z,.985)*(1.-smoothstep(.04,.13,w))*(1.-step(.5,v.dach)); let zi = floor(vec2f(qu/.24+.5*floor(sl/.34), sl/.34)); c *= mix(1., (.72+.4*smoothstep(0.,.35,fract(sl/.34)))*(.9+.2*hz(zi)), z);
    let ws = schneeMenge(p.xy, p.z)*smoothstep(.34,.60,n.z); if (ws > 0.) { return fertig(mix(c*mix(li, licht(vec3f(0,0,1), sh), .45), schneeFarbe(p.xy, length(v.p)*F.par.w)*mix(li, licht(vec3f(0,0,1), sh), .25), ws)*.88, v.p); } return fertig(c*.88*mix(li, licht(vec3f(0,0,1), sh), .45), v.p);
  }
  if (v.dach > .5) { return fertig(vordach(p, n, typ, saat, H.b.xy, length(v.p)*F.par.w)*select(1., .28, H.a.w >= 32768.)*select(li, F.ambU.rgb*1.25+F.ambO.rgb*.18+lampe(v.p, n), n.z < -.3), v.p); }
  if (n.z < -.3) { return fertig(vec3f(.17,.1,.055)*(.8+.4*step(.08,fract(dot(p.xy,vec2f(.8,.6))/.2)))*F.ambU.rgb*1.1, v.p); }
  let t = normalize(vec2f(-n.y,n.x)+1e-5); let vz = select(-1., 1., dot(n.xy,v.n.xy) > 0.); let u = v.wa.x*vz; let wc = select(vec4f(v.wc.zyx, -v.wc.w), v.wc, vz > 0.); let br2 = v.wb.x*.5; let wm = dot(p.xy-mitte, t)-u; let q = vec2f(u, y); let aa = vec2f(abs(dot(dx.xy,t))+abs(dot(dy.xy,t)), abs(dx.z)+abs(dy.z))*.7+.002; let fein = 1.-smoothstep(.04,.25,max(aa.x,aa.y));
  let seite = hz(vec2f(floor(atan2(n.y,n.x)*2.6+.5), saat)); var fh = tr/nSt; let giebel = step(tr+.15, y);
  var cw = 2.7+md(saat,5.)*.17; var fm = vec2f(.5+md(saat,3.)*.05,.62); var br = 1.0; let laeden = typ<=1. && H.trim.r >= 0.; // Farbe unter null: keine Läden, dafür Fensterrahmen in dieser Farbe
  if (typ==1.) { cw = 1.95+md(saat,4.)*.16; fm = vec2f(.42,.52); }
  if (typ==2.) { cw = 3.4+md(saat,4.)*.35; fm = vec2f(select(.85,1.15,md(saat,2.)<1.), select(.72,1.02,md(saat,3.)<1.)); br = select(.85,.25,md(saat,3.)<1.); }
  if (typ==3.) { cw = 4.; fm = vec2f(1.75,.5); br = max(fh-1.8,.8); }
  if (typ==4.) { cw = 5.2; fm = vec2f(.4,.3); br = 1.5; }
  if (typ==5.) { cw = 3.1; fm = vec2f(.35,.3); br = 1.45; }
  let spitz = typ==6. && H.trim.r < 0.; if (typ==6.) { cw = 3.6; fm = vec2f(.55,1.9); fh = max(tr,6.); br = 1.6; if (fh > 9.) { cw = 5.2; fm = vec2f(.72,min(fh*.24,3.1)); br = fh*.30; } } // hohe Kirchen: hohe Fenster, weit über dem Boden
  if (typ==7.) { cw = 3.2; fm = vec2f(1.05,.72); br = .85; }
  let oben = y+v.wa.y; let koerper = v.wb.z > .5 && oben > tr+2.8 && typ != 6.; var ub = 0.; var erst = 0.; // koerper: gerade Wand, die weit über den tiefsten Dachrand hinausgeht, weil der zu einem Anbau gehört. Darüber beginnen eigene Stockwerke, bis unter das Dach gleichmässig verteilt
  if (koerper && y > tr+.6) { ub = tr+.6; erst = nSt; let hk = oben-ub-.15; fh = hk/max(1.,round(hk/2.8)); }
  fm.y = min(fm.y, (fh-br)*.5-.12);
  // Spalten: so viele, wie ganz auf diese Wand passen, gleichmässig verteilt. Vorher lief ein Raster über das ganze Haus und jede Ecke schnitt Fenster durch
  let platz = fm.x*2.+select(.30, fm.x*2.08+.26, laeden); var sp = min(round(v.wb.x/cw), floor(v.wb.x/platz)); ub += floor((y-ub)/fh)*fh; let fo = ub+br+fm.y*2.+.1; let hoch = fo > tr+.15 && !koerper; cw = v.wb.x/max(sp,1.); // fo: Oberkante des Fensters; ub: Boden dieses Stockwerks; hoch: im Giebel, dort eines unter der Spitze
  let df = oben-fo-.12; let frei = vec2f(mix(-br2, wc.w, clamp((wc.x-df)/max(wc.x-wc.y,.01),0.,1.)), mix(br2, wc.w, clamp((wc.z-df)/max(wc.z-wc.y,.01),0.,1.))); // von wo bis wo die Wand auf dieser Höhe unter der Dachschräge noch reicht
  let c = vec2f(floor((u+br2)/cw), erst+floor((y-select(0.,tr+.6,erst > 0.))/fh)); let fm0 = select((c.x+.5)*cw-br2, (frei.x+frei.y)*.5, hoch); let f = vec2f(u-fm0, y-ub); let halb = platz*.5-.06;
  let passt = step(.5,sp)*(1.-v.wb.y)*step(wc.y,df)*step(frei.x, fm0-halb)*step(fm0+halb, frei.y)*(1.-step(v.wd.x, fm0+halb)*step(fm0-halb, v.wd.y)*step(v.wd.z-.1, df+.22+fm.y*2.)); // das ganze Fenster samt Läden muss auf der Wand liegen
  let zu = hz(vec2f(select(c.x,0.,hoch),c.y)*vec2f(1.,3.7)+saat*1.3+seite*91.+floor(wm)*.7); var da = step(0.,y)*uf*step(.05,fm.y)*passt*step(fo,oben);
  if (typ==8.) { da = 0.; } else if (typ==4.) { da *= step(.7,zu); } else if (typ==5.) { da *= step(.6,zu)*step(c.y,.5); } else if (typ==3.) { da *= step(.18,seite); } else { da *= step(.1,zu); }
  let wohn = typ<=2.||typ>=6.; let tuer = select(step(.45,seite), step(.55,seite), wohn); let tl = select(0., (floor(md(saat,3.))-.5)*3., wohn)-wm; let tx = (floor((clamp(tl,-br2,br2-.01)+br2)/cw)+.5)*cw-br2; // Tür: in der Spalte, die der Mitte des Hauses am nächsten ist, und nur auf einer Wand
  if ((zier & 16u) > 0u) { da *= step(.5, zu); } let bogen = (zier & 4u) > 0u && y < fh && v.wb.x > 7. && typ < 1.5; if (bogen) { da = 0.; }
  if (wohn && tuer>.5 && c.y<.5 && abs(tl) < br2 && abs(u-tx)<cw*.5) { da = 0.; }
  if (koerper && erst < .5 && fo > tr+.15) { da = 0.; } // dort stösst das Dach des Anbaus an
  if (hoch) { da *= select(step(c.y,nSt+.5)*step(abs(f.x),platz*.5+.1), 0., typ==2.||typ==7.||typ==3.); } // im Giebel nur eines
  // Wandoberfläche
  let w = H.wand.rgb; let alt = rausch(vec2f(u*.35,y*.12)+saat); let unten = step(y, fh)*step(1.5,nSt); var putz = w*(.93+.09*rausch(q*2.3)+.05*fein*(hz(floor(q*70.))-.5));
  if (typ==1.||typ==4.) { let b = select(.155,.2,typ==4.); let quer = typ==4.||md(saat,3.)<1.; let wa = select(y,u,quer); let i = floor(wa/b); let fr = fract(wa/b);
    var hh = w*(.72+.5*hz(vec2f(i,saat)))*(.86+.24*rausch(select(vec2f(u*1.2,y*30.),vec2f(u*30.,y*1.2),quer))); hh *= mix(1., smoothstep(0.,.09,fr)*(.86+.14*smoothstep(1.,.85,fr)), 1.-smoothstep(.02,.09,select(aa.y,aa.x,quer)));
    hh = mix(hh, vec3f(dot(hh,vec3f(.34)))*1.25, .35*alt); if (typ==1.&&unten>0.&&md(saat,4.)<2.8) { putz = vec3f(.62,.58,.5)*(.93+.1*rausch(q*2.)); } else { putz = hh; } }
  if ((zier & 64u) > 0u) { let r = vec2f(u/.10, y/.13); let z = floor(r.y); let k = vec2f(floor(r.x+hz(vec2f(z,2.))*7.), z); putz = w*(.86+.28*rausch(vec2f(u*.7,y*.5)+saat))*mix(1., (.70+.55*hz(k))*mix(.45, 1.08, smoothstep(0.,.35,fract(r.y)))*(.8+.2*smoothstep(0.,.14,fract(r.x+hz(vec2f(z,2.))*7.))), 1.-smoothstep(.02,.08,max(aa.x,aa.y))); }
  if (typ==3.) { putz = w*(.84+.2*mix(.5,smoothstep(.25,.5,abs(fract(u/.28)-.5)),1.-smoothstep(.03,.14,aa.x)))*(.95+.05*step(.02,fract(y/3.2))); }
  if (typ==2.&&md(saat,5.)<1.&&c.y>=nSt-1.) { putz = vec3f(.198,.087,.03)*(.8+.35*hz(vec2f(floor(u/.12),saat)))*mix(1.,smoothstep(0.,.12,fract(u/.12)),fein); }
  let unter = select(min(fh, select(3.1, fh, nSt > 1.5)), fh*bis, bis > 0.); if (H.b.w > 0. && y < unter) { putz = farbeAus(H.b.w)*(.93+.09*rausch(q*2.3)); if ((zier & 2u) > 0u) { putz = bruchstein(q, farbeAus(H.b.w), fein); } } // Erdgeschoss in eigener Farbe, auch wo das Dach bis zum ersten Stock herunterreicht
  putz *= 1.-.13*alt*smoothstep(1.,4.,y);
  if (typ!=4. && (zier & 128u) == 0u) { putz = mix(putz, vec3f(.24,.235,.225)*(.9+.2*rausch(q*4.)), (1.-smoothstep(.38,.38+aa.y,y))*select(.9,.4,typ==5.)); }
  if ((zier & 1u) > 0u && y > unter-.12) { // Riegelbau: Schwelle und Rähm je Stockwerk, Riegel unter und über den Fenstern, Ständer, Streben
    let hb = vec2f(.085)+aa*.5; let x = abs(f.x); var b = max(step(f.y,.16), 1.-smoothstep(hb.y-aa.y,hb.y+aa.y,abs(f.y-br+.11))); b = max(b, (1.-smoothstep(hb.y-aa.y,hb.y+aa.y,abs(f.y-br-fm.y*2.-.11)))*.999); b = max(b, 1.-smoothstep(hb.x-aa.x,hb.x+aa.x,abs(x-fm.x-.10))); b = max(b, 1.-smoothstep(hb.x-aa.x,hb.x+aa.x,cw*.5-x));
    if (hz(c+saat) > .55) { let s = clamp(f.y/fh,0.,1.); b = max(b, (1.-smoothstep(hb.x-aa.x,hb.x+aa.x,abs(x-mix(cw*.5-.08,fm.x+.16,s))))*step(fm.x,x)); } putz = mix(putz, farbeAus(H.wand.w)*(.82+.3*rausch(vec2f(u*3.,y*3.))), b); }
  var dunkel = (1.-.42*smoothstep(tr-1.1,tr,y)*(1.-giebel))*(.72+.28*smoothstep(-.1,.7,y)); var farbe = putz; var glas = 0.;
  if (laeden && da > 0.) { let lb = fm.x*.52; let l = max(rk(f,vec2f(-fm.x-lb-.03,br+fm.y),vec2f(lb,fm.y+.02),aa), rk(f,vec2f(fm.x+lb+.03,br+fm.y),vec2f(lb,fm.y+.02),aa));
    var lf = trim; if ((zier & 8u) > 0u) { let z = fract((y+abs(abs(f.x)-fm.x-lb-.03))/.34); lf = mix(trim, select(vec3f(.045,.04,.04), vec3f(.78,.76,.71), trim.r < .06), smoothstep(.5-aa.y*2.,.5+aa.y*2.,z)); } // Zacken: zu Schwarz kommt Weiss, zu Rot Schwarz
    farbe = mix(farbe, lf*(.8+.3*mix(.6,smoothstep(.2,.5,abs(fract(y/.055)-.5)),1.-smoothstep(.012,.04,aa.y))), l*da*step(cw*.5-fm.x-lb*2.,3.)); }
  if ((zier & 32u) > 0u && typ == 1. && y > unter) { // Malerei: Ranken um die Fenster und ein Band je Stockwerk
    let g = abs(f-vec2f(0.,br+fm.y))-fm; let d = max(g.x,g.y); let rand = smoothstep(.05,.09,d)*(1.-smoothstep(.26,.34,d))*da; let band = smoothstep(.16,.20,f.y)*(1.-smoothstep(.44,.50,f.y))*step(.5,sp); let k = vec2f(abs(f.x),f.y)*15.; let r = abs(sin(k.x+1.7*sin(k.y*.9))*sin(k.y+1.7*sin(k.x*.9)));
    farbe = mix(farbe, vec3f(.50,.50,.45), max(rand,band*.8)*mix(.30, .85*(1.-smoothstep(.14,.30,r)), fein)); }
  if (bogen) { let n = max(1.,floor(v.wb.x/3.4)); let bw = v.wb.x/n; let x = u+br2-(floor((u+br2)/bw)+.5)*bw; let rb = min(1.15, fh-1.15); let d = select(length(vec2f(x,y-(fh-rb-.3))), abs(x), y < fh-rb-.3)-rb; farbe = mix(farbe, vec3f(.27,.27,.27)*(.85+.3*hz(vec2f(floor(y/.35),floor(x)))), 1.-smoothstep(.17,.17+aa.x,d)); farbe = mix(farbe, vec3f(.055,.050,.045)*(.6+.8*smoothstep(0.,2.,y)), 1.-smoothstep(-aa.x,aa.x,d)); }
  let m = vec2f(0.,br+fm.y); let par = .13*vec2f(dot(V.xy,t), V.z)/max(-dot(V,n),.25); var offen = rk(f, m, fm, aa)*da;
  if (spitz) { let bo = m.y+fm.y-fm.x*1.732; if (f.y > bo) { offen *= 1.-smoothstep(fm.x*2.-aa.x,fm.x*2.+aa.x,length(vec2f(abs(f.x)+fm.x,f.y-bo))); } } else if (typ==6. && f.y > m.y+fm.y-fm.x) { offen *= 1.-smoothstep(fm.x-aa.x,fm.x+aa.x,length(f-vec2f(0.,m.y+fm.y-fm.x))); } // Spitzbogen oder Rundbogen
  farbe = mix(farbe, vec3f(.55,.54,.52), rk(f, vec2f(0.,br-.05), vec2f(fm.x+.07,.045), aa)*da*select(1.,0.,typ==3.));
  let fi = f+par; let rs = select(.065,.045,typ==2.||typ==7.); let innen = rk(fi, m, fm, aa); var scheibe = rk(fi, m, fm-rs, aa);
  if (typ<=1.) { scheibe *= smoothstep(.028,.028+aa.x,abs(fi.x)); if (md(saat,3.)<2.) { scheibe *= smoothstep(.013,.013+aa.y,abs(fi.y-m.y-fm.y*.35)); } }
  if (spitz) { let bo = m.y+fm.y-fm.x*1.732; scheibe *= smoothstep(.045,.045+aa.x,abs(fi.x))*smoothstep(.03,.03+aa.y,abs(md(fi.y-br,1.1)-.55)); if (fi.y > bo) { scheibe *= 1.-smoothstep(fm.x*2.-rs-aa.x,fm.x*2.-rs+aa.x,length(vec2f(abs(fi.x)+fm.x,fi.y-bo))); } } // Stab in der Mitte und Quersprossen aus Stein
  if (typ==2.||typ==7.||typ==3.) { scheibe *= smoothstep(.03,.03+aa.x,abs(abs(fi.x)-select(0.,.6,typ==3.))); }
  var rahmen = vec3f(.74,.73,.7); if (typ==2.||typ==7.||H.trim.r<0.) { rahmen = trim; } if (typ==3.) { rahmen = vec3f(.12); }
  farbe = mix(farbe, putz*.5, offen); farbe = mix(farbe, rahmen, offen*innen);
  let gl = offen*innen*scheibe; let vor = step(.5,zu)*smoothstep(fm.x*(.35+.5*zu),fm.x*(.35+.5*zu)+.05,abs(fi.x)); var raum = mix(vec3f(.018,.02,.022), vec3f(.5,.47,.42)*(.75+.25*sin(fi.x*55.)), vor*.55);
  if (zu > .86 && typ != 6.) { raum = mix(raum, vec3f(.55,.54,.5), step(m.y, fi.y)); }
  var zug = 0.; if (H.wand.w > 0. && zu > .42 && typ != 6. && (zier & 1u) == 0u) { zug = 1.; raum = farbeAus(H.wand.w)*mix(.85, .55+.55*smoothstep(0.,.35,fract(y/.06)), 1.-smoothstep(.015,.05,aa.y)); } // farbige Storen, ganz unten
  farbe = mix(farbe, raum, gl); glas = gl*(1.-.85*zug);
  if (bogen) { glas = 0.; } var tm = vec2f(.5,1.05); if (typ==5.) { tm = vec2f(1.25,1.08); } if (typ==4.) { tm = vec2f(1.7,1.6); } if (typ==3.) { tm = vec2f(1.9,1.9); } if (typ==6.&&fh>9.) { tm = vec2f(.95,1.65); }
  let to = rk(q, vec2f(tx,tm.y+.02), tm, aa)*tuer*uf*(1.-step(v.wd.x,tx+tm.x)*step(tx-tm.x,v.wd.y)*step(v.wd.z,oben))*(1.-step(7.5,typ))*step(abs(tl),br2)*step(tm.x*2.+.3,v.wb.x)*(1.-v.wb.y)*step(tm.y*2.+.1,oben)*select(1.,0.,bogen);
  if (to > 0.) { var tf = trim*.8*(.85+.25*step(.12,abs(fract((q.x-tx)*1.6)-.5))); if (typ==5.) { tf = mix(vec3f(.62),trim,step(.5,fract(saat*.37)))*(.78+.25*smoothstep(0.,.08,fract(y/.42))); } if (typ==3.) { tf = vec3f(.42,.44,.45)*(.75+.3*fract(y/.3)); } if (typ==4.) { tf = w*.6*(.8+.3*step(.06,fract(u/.24))); }
    if (H.trim.w > 0.) { tf = farbeAus(H.trim.w)*select(.92+.08*step(.12,abs(fract((q.x-tx)*1.6)-.5)), .8+.2*smoothstep(0.,.08,fract(y/.42)), typ==5.); }
    farbe = mix(farbe, tf, to); glas *= 1.-to; }
  if ((typ==7.||(typ==2.&&md(saat,2.)<1.)||(typ==1.&&md(saat,5.)<2.)) && n.y < -.25 && c.y >= 1. && y < tr+.2 && v.wb.y < .5 && v.wb.x > 2.5 && abs(u+wm) < select(4.6,60.,typ==7.)) { // Balkone
    let pl = 1.-smoothstep(.16,.16+aa.y,f.y); let gel = (1.-smoothstep(1.02,1.02+aa.y,f.y))*(1.-pl); var gf = trim*(.75+.35*step(.3,fract(u/.12))); if (typ==1.) { gf = w*1.25*(.7+.4*smoothstep(0.,.12,fract(u/.14))); } else if (md(saat,3.)<1.) { gf = vec3f(.33,.42,.44); }
    farbe = mix(farbe, mix(gf, vec3f(.25), smoothstep(.95,.97,f.y)), gel*.93); farbe = mix(farbe, vec3f(.5,.49,.47), pl); glas *= 1.-max(gel*.93,pl); dunkel *= 1.-.3*smoothstep(1.02,fh,f.y); }
  let R = reflect(V,n); let fr = .06+.75*pow(1.-max(-dot(V,n),0.),4.); let spiegel = mix(vec3f(.10,.13,.08)*F.ambO.g, himmel(normalize(vec3f(R.xy,max(R.z,.02)))), smoothstep(-.03,.12,R.z+.06*rausch(R.xy*9.)));
  var aus = farbe*dunkel*.95*li+(spiegel*fr+vec3f(1.,.6,.24)*step(.52,zu)*F.par.x*.8)*glas; let gx = pow(max(dot(R,F.sonne.xyz),0.),180.)*glas*sh; aus += F.sonnF.rgb*gx*1.5; return fertig(aus, v.p);
}
// Holz: auf der Platte Bretter quer zum Weg (w: Richtung des Wegs), sonst gemaserte Balken
fn holzbau(p: vec3f, n: vec3f, w: f32, e: f32) -> vec3f {
  let r = vec2f(cos(w),sin(w)); let u = dot(p.xy, r); let q = dot(p.xy, vec2f(-r.y,r.x)); let nah = 1.-smoothstep(.02,.09,e); let grau = vec3f(.30,.265,.22);
  if (n.z < .6) { return grau*mix(vec3f(1.), vec3f(.86,.78,.66), .5)*(.80+.30*rausch(vec2f((p.x+p.y)*1.3, p.z*22.))); }
  let i = floor(u/.16); let f = fract(u/.16); return grau*mix(1., (.74+.5*hz(vec2f(i,3.)))*mix(.25, 1., smoothstep(.0,.05+e*2.,f)*smoothstep(1.,.95-e*2.,f)), nah)*(.86+.28*rausch(vec2f(u*31.,q*1.9)));
}
@fragment fn betonF(v: HV) -> @location(0) vec4f {
  let V = normalize(v.p); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } let p = v.p+F.kam.xyz; let w = length(v.p)*F.par.w;
  if ((v.h & 255u) == 5u) { return fertig(mix(holzbau(p, n, f32(v.h >> 8u)*.0245437, w), schneeFarbe(p.xy, w), schneeMenge(p.xy, p.z)*smoothstep(.5,.8,n.z))*(licht(n, schatten(v.p,n))*select(1., unterFahrzeug(v.p), n.z > .6)+lampe(v.p,n)), v.p); } // Stege aus Holz
  if (v.h == 6u) { return fertig(vec3f(.012,.013,.014)*licht(n, .3), v.p); } // Öffnung eines Durchlasses
  if ((v.h & 255u) == 8u) { let t = f32(v.h >> 8u)/255.; let l3 = p.x+p.y; let k = rausch(p.xy*9.+vec2f(p.z*7.,p.z*5.))*.5+rausch(vec2f(l3*23.,p.z*27.)+p.xy*11.)*.5; var c = mix(vec3f(.33,.325,.30), vec3f(.40,.36,.285), t)*(.74+.5*k); c *= 1.-.35*smoothstep(.5,.8,rausch(vec2f(l3*3.1,p.z*.8)+p.xy))*(1.-abs(n.z)); c = mix(c, vec3f(.10,.125,.05), .45*smoothstep(.55,.8,rausch(p.xy*2.3+p.z*3.))*(1.-smoothstep(.3,.9,abs(n.z)))); return fertig(mix(c, schneeFarbe(p.xy, w), schneeMenge(p.xy, p.z)*smoothstep(.5,.8,n.z))*(licht(n, schatten(v.p,n))+lampe(v.p,n)), v.p); } // Brunnen: behauener Stein, unten etwas Moos
  if (v.h == 7u) { let we = wellen(p.xy*2.2, vec2f(.6,.3), .55)*(1.-smoothstep(.03,.15,w)); let N = normalize(vec3f(-we.xy*.05, 1.)); var R = reflect(V, N); R.z = abs(R.z); let fr = .03+.97*pow(1.-max(-dot(V,N),0.), 5.); let sh = schatten(v.p, vec3f(0.,0.,1.)); let gl = pow(max(dot(R,F.sonne.xyz),0.), 220.)*4.*sh*F.sonne.w; return fertig(vec3f(.085,.125,.110)*(.85+.3*rausch(p.xy*3.))*licht(vec3f(0.,0.,1.), sh)*(1.-fr)+himmel(R)*fr*(.5+.5*sh)+F.sonnF.rgb*gl, v.p); } // Wasser im Becken
  if (v.h == 9u) { let t = rausch(vec2f((p.x+p.y)*60., p.z*14.+F.kam.w*16.)); return fertig(vec3f(.52,.58,.60)*(.55+.75*t)*licht(vec3f(0.,0.,1.), schatten(v.p,vec3f(0.,0.,1.))), v.p); } // Wasserstrahl
if (v.h == 2u) { let R = reflect(V, n); return fertig(vec3f(.20,.205,.21)*licht(n, schatten(v.p,n))+himmel(normalize(vec3f(R.xy,max(R.z,.02))))*.16, v.p); } // Geländer
  if (v.h == 3u) { return fertig(vec3f(.43,.44,.45)*(licht(n, schatten(v.p,n))+lampe(v.p,n)), v.p); } // Stützen: gestrichener Stahl
  var oben = asphalt(p.xy, w)*mix(1., clamp(dot(foto(v.p.xy, vec2f(2.4,0.), vec2f(0.,2.4)), vec3f(.3,.59,.11)), .09, .30)/.19, .38); var seite = vec3f(.36,.35,.33)*(.78+.38*rausch(vec2f(p.x+p.y,p.z*3.)*1.7)); seite *= 1.-.25*smoothstep(.55,.8,rausch(vec2f((p.x+p.y)*3.,p.z*.4))); if (v.h == 1u) { return fertig(seite*1.12*licht(n, schatten(v.p,n)), v.p); }
  var g = deckKarte(v.p.xy, w); if (v.h == 4u) { let b = wegKarte(v.p.xy, w); if (b.r >= g.r && b.r > .02 && abs(b.b-.475) > .04) { g = b; } } // Stück am Ufer: dort liegt die Strasse in der Karte des Bodens. .475 ist ein Gleis: Es führt unten hindurch und gehört nicht auf die Platte. Es gilt, wer weiter vom Rand weg ist: Sonst läuft das runde Ende der Strasse mit seinem Randstein quer über die Brücke
  if (g.r > .02 && n.z > .6) { oben = belag(oben, vec4f(g.rgb,0.), v.p.xy, p.xy, w, vec3f(0.,0.,1.)).c; }
  if (n.z > .6) { oben *= 1.-spurKarte(v.p.xy, w).a*(.62+.30*rausch(p.xy*7.)); } // Gummispuren auch auf Brücken
  var ws = 0.; if (n.z > .6) { let sp = spurKarte(v.p.xy, w); ws = schneeStrasse(p.xy, p.z, select(0., (g.r-.5)*3., g.r > .02))*(1.-min(sp.r*.45+sp.g*.8, .9)); oben = mix(oben, schneeFarbe(p.xy, w)*vec3f(.90,.91,.93)*mix(vec3f(1.), vec3f(.72,.77,.84), min(sp.r,1.)), ws); }
  let sh = schatten(v.p,n); return fertig(naesse(mix(seite, oben, smoothstep(.6,.8,abs(n.z)))*(licht(n, sh)*unterFahrzeug(v.p)+lampe(v.p,n)), v.p, p.xy, sh, smoothstep(.8,.95,n.z)*(1.-ws)), v.p);
}

/* ---------- Tunnel ----------
   q: Meter links der Mitte (Fahrbahn, Decke) oder Höhe über dem Boden (Wand), Länge in Metern (Muster wiederholen sich alle 36 m), Meter bis ans Tageslicht. h: Art und halbe Fahrbahn, siehe tunnel.js */
struct TV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) q: vec3f, @location(3) @interpolate(flat) h: vec2f }
@vertex fn tunV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) h: u32, @builtin(instance_index) i: u32) -> TV { var a: TV; a.p = p+orte[i].xyz; a.o = S.vp*vec4f(a.p,1.); a.n = n.xyz; a.q = vec3f(n.w*16., f32(h&0xfffu)*.02, f32((h>>12u)&0xffu)*.25); a.h = vec2f(f32((h>>20u)&0xfu), f32(h>>24u)*.05); return a; }
@fragment fn tunF(v: TV) -> @location(0) vec4f {
  let V = normalize(v.p); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } let p = v.p+F.kam.xyz; let e = length(v.p)*F.par.w; let aa = e*.6+.004; let art = i32(v.h.x+.5); let b = v.h.y; let u = v.q.x; let s = v.q.y; let sh = schatten(v.p, n); let nah = 1.-smoothstep(.02,.12,e);
  let l3 = p.x+p.y; var c = vec3f(.36,.35,.33)*(.78+.38*rausch(vec2f(l3,p.z*3.)*1.7)); c *= 1.-.25*smoothstep(.55,.8,rausch(vec2f(l3*3.,p.z*.4))); if (art == 3) { return fertig(c*(licht(n, sh)+lampe(v.p,n)), v.p); } // Beton: Portal, Mauern, Dach
  tuD = v.q.z+.001; let tag = exp(-tuD*.16); let bahn = art == 4 || art == 6; let sm = md(s, 12.)-6.; let pool = exp(-sm*sm*.05); var hell = select(.62+.60*pool, .30, bahn); var glanz = vec3f(0.); // Lampen alle 12 m
  if (art == 0 || art == 7) { let r = b-abs(u); c = asphalt(p.xy, e)*.95; var m = -1.; if (art == 0) { m = max(min(.075-abs(u), 1.5-abs(md(s,9.)-1.5)), .07-abs(r-.24)); } c = mix(c, vec3f(.62,.62,.60), smoothstep(-aa,aa,m)*(.7+.3*rausch(p.xy*3.)));
    let k = smoothstep(-aa,aa,-r); c = mix(c, vec3f(.27,.265,.25)*(.85+.3*rausch(p.xy*5.))*mix(1., .7+.3*smoothstep(0.,.03+e,abs(fract(s/1.5)-.5)), nah), k); c *= 1.-.45*(1.-smoothstep(0.,.05+aa,abs(r+.03))); } // neben der Fahrbahn ein schmaler Gehweg
  else if (art == 5) { c = vec3f(.24,.235,.225)*(.85+.3*rausch(p.xy*4.)); }
  else if (art == 4) { c = schotter(p.xy, e)*.55; }
  else if (art == 6) { c = vec3f(.15,.142,.13)*(.7+.6*rausch(vec2f(s*.9,u*1.4)))*(.8+.4*rausch(vec2f(s*4.,u*3.))); }
  else if (art == 1) { let platte = smoothstep(-aa,aa,2.6-u); let fuge = (1.-smoothstep(.008,.012+aa,abs(md(s,3.)-1.5)))*nah; c = mix(vec3f(.19,.185,.18)*(.85+.3*rausch(vec2f(s*2.,u*.7))), vec3f(.47,.465,.44)*(.90+.16*rausch(vec2f(s*3.,u*.5))), platte); c *= 1.-.45*fuge; c *= mix(.55, 1., smoothstep(0.,.55,u+.25*rausch(vec2f(s*4.,2.)))); c *= 1.-.5*(1.-smoothstep(.015,.02+aa,abs(u-2.6)));
    hell *= mix(.72,1.05,smoothstep(.2,2.4,u)); let x = abs(md(s,36.)-18.); let y = u-1.25; if (b > 1.6 && x < .62 && abs(y) < .30) { let pf = max(abs(y)-.05, x-.36) < 0. || (abs(abs(y)+(x-.30)*.8-.02) < .045 && x > .16); glanz = mix(vec3f(.01,.34,.10), vec3f(.85,.95,.88), select(0.,1.,pf)); c = vec3f(.02); } // Fluchtweg nach beiden Seiten
    let q = abs(md(s,12.)-1.); if (b > 1.6 && q < .07 && abs(u-.62) < .09) { c = vec3f(.8,.78,.7); glanz = lampe(v.p, V*-1.)*vec3f(2.2,2.,1.6); } } // Rückstrahler
  else { c = vec3f(.17,.165,.16)*(.8+.4*rausch(vec2f(s*.7,u*.9))); let reihe = select(0., b*.45, b > 4.); let x = abs(abs(u)-reihe); hell *= .55; if (abs(sm) < .8 && x < .15 && n.z < -.9) { glanz = vec3f(1.,.92,.78)*3.2; } }
  let amb = mix(F.ambU.rgb, F.ambO.rgb, n.z*.5+.5)*tag*.8; let L = amb+F.sonnF.rgb*max(dot(n,F.sonne.xyz),0.)*sh+vec3f(1.,.90,.74)*.34*hell*(1.-tag*.7); var unten = 1.; if (n.z > .6) { unten = unterFahrzeug(v.p); }
  return fertig(c*(L*unten+lampe(v.p,n))+glanz, v.p);
}

/* ---------- Bäume ---------- */
fn zuf(t: vec3f) -> vec3f { let q = floor(t.xy*8.); return vec3f(hz(q), hz(q*1.37+11.), hz(q*.73+47.)); }
fn art(r: vec3f) -> u32 { let z = fract(r.y*5.37+r.z*3.71); if (r.x < F.wald.x) { return NADEL+select(select(2u,1u,z < .84),0u,z < .66); } return min(u32(z*f32(NADEL)), NADEL-1u); } // Nadelbäume: zwei Drittel Fichten, dazu Föhren und Lärchen
// NADEL (Nummer des ersten Nadelbaums, davor alle Laubbäume) und ARTEN (Zahl aller Arten) setzt haupt.js
fn breite(a: u32, r: vec3f) -> f32 { return select(.86+.3*r.z, .85+.4*r.y, a >= NADEL); }
struct BV { @builtin(position) o: vec4f, @location(0) uv: vec2f, @location(1) c: vec3f, @location(2) d: vec4f, @location(3) @interpolate(flat) e: u32, @location(4) w: vec3f } // w: Schnee, Herbst, Helligkeit des Lichts
struct SV { @builtin(position) o: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) e: u32 }
struct BO { p: vec3f, n: vec3f, uv: vec2f, c: vec3f, e: u32, w: vec2f }
fn baumLicht(b: BO) -> BV { // Licht, Schatten und Dunst pro Ecke: spart Arbeit bei tausenden Blättern
  let n = normalize(b.n); let sh = schatten(b.p, n*.3+F.sonne.xyz*2.); let durch = max(dot(normalize(b.p),F.sonne.xyz),0.); let l = mix(F.ambU.rgb,F.ambO.rgb,n.z*.5+.5)*1.25+F.sonnF.rgb*(max(dot(n,F.sonne.xyz)*.78+.22,0.)+pow(durch,3.)*.35)*sh+lampe(b.p,n)*1.2;
  var o: BV; o.o = S.vp*vec4f(b.p,1.); o.uv = b.uv; o.e = b.e; o.c = b.c*l*1.08; o.d = dunst(b.p); o.w = vec3f(b.w, dot(l, vec3f(.3,.59,.11))*1.08); return o;
}
fn ton(t: vec3f, r: vec3f, a: u32, rel: vec2f) -> vec3f {
  let laubbaum = a < NADEL; var c = mix(vec3f(.8,.9,.85), vec3f(1.1,1.12,1.), r.y); if (laubbaum) { c = mix(vec3f(.84,.96,.80), vec3f(1.10,1.13,.84), r.z)*(.92+.22*r.y); } // heller Boden im Luftbild darf Laub nicht braun färben
  let f = foto(rel, vec2f(3.,0.), vec2f(0.,3.)); let g = max(f.g,.01); let l = clamp(g/.06, .55, 1.9); let ge = c*mix(vec3f(1.), vec3f(clamp(f.r/g*1.28,.6,select(1.5,1.06,laubbaum)), 1., clamp(f.b/g*1.75,.6,select(1.4,1.1,laubbaum)))*l, .5); return mix(vec3f(dot(ge,vec3f(.3,.59,.11))), ge, .84)*vec3f(.90,.80,.88);
}
// Farbe des Herbstlaubs als Faktor auf die Helligkeit des Blatts: gelb, orange, rostbraun, dazwischen noch grüne Bäume. w: wie weit dieser Baum ist
struct Laub { c: vec3f, w: f32 }
fn herbstlaub(r: vec3f, a: u32) -> Laub { let z = fract(r.x*7.7+r.z*3.3); var l: Laub; l.w = F.wet[2].y; l.c = select(select(select(vec3f(1.45,1.62,.34), vec3f(1.55,.70,.24), z < .82), vec3f(2.35,1.22,.20), z < .55), vec3f(2.45,1.85,.26), z < .32)*(.80+.35*r.y); if (a == NADEL+2u) { l.c = vec3f(2.3,1.55,.30); } else if (a > NADEL-1u) { l.w = 0.; } return l; }
fn kahl(a: u32) -> bool { return F.wet[2].z > .5 && (a < NADEL || a == NADEL+2u); } // Laubbäume und Lärchen im Winter
/* Krone über der Strasse freischneiden (baumschnitt.js). p: Meter ab Stammfuss, h: Baumhöhe, b: Breite, k: Abstand zur Fahrbahn, freie Höhe, Richtung zur Strasse */
fn schnitt(p: vec3f, h: f32, b: f32, a: u32, k: vec4f, rinde: bool) -> vec3f {
  let weit = KWEIT[a]*b*h; if (k.y <= 0. || k.x >= weit) { return p; }
  let tief = KTIEF[a*4u+min(u32(max(k.x, 0.)/(b*h)*10.), 3u)]*h; if (tief >= k.y) { return p; } // hängt dort gar nicht so tief
  let rund = k.z*k.z+k.w*k.w < .5; let v = p.x*k.z+p.y*k.w; let r = sqrt(p.x*p.x+p.y*p.y); // v: Meter vom Stamm gegen die Strasse
  let seite = select(smoothstep(-.5*weit, .35*max(k.x, 0.)+.01, v), 1., rund); let fuss = .14*(1.-smoothstep(.05, .11, p.z/h)); let ast = select(1., smoothstep(.05+fuss, .13+fuss, r/(b*h)), rinde); let mit = select(1., max(smoothstep(.1*h, max(tief, .22*h), p.z), smoothstep(.05+fuss, .13+fuss, r/(b*h))), rinde); // mit: Der Stamm streckt sich mit den Ästen in die Höhe, sonst werden sie dazwischen zu senkrechten Fäden gezogen. fuss: Am Boden gehören auch die Wurzelanläufe zum Stamm, sonst stehen sie als Zacken in die Höhe
  let heben = max(min(k.y, .5*h)-tief, 0.)*(1.-smoothstep(.62, .9, k.y/h))*seite*mit; let z = p.z+heben*(1.-clamp((p.z-tief)/(h-tief), 0., 1.));
  let zu = select(0., 1.-min(max(k.x-.1, .3)/weit, 1.), k.y > .5*h)*(1.-smoothstep(k.y, k.y+1.2, z))*ast; // kleiner Baum: dort schmaler statt höher
  if (rund) { return vec3f(p.x*(1.-zu), p.y*(1.-zu), z); } let w = max(v, 0.)*zu; return vec3f(p.x-k.z*w, p.y-k.w*w, z);
}
fn baumO(lp: vec3f, nn: vec4f, uv: vec2f, eb: u32, nr: u32, tonAn: bool) -> BO {
  let t = baeume[nr]; let r = zuf(t.xyz); let a = art(r); let w = r.z*6.283; let br = breite(a, r); let co = cos(w); let si = sin(w);
  var p = lp; p = vec3f((co*p.x-si*p.y)*br, (si*p.x+co*p.y)*br, p.z); let z = F.kam.w; let wi = F.wet[5].z; p.x += sin(z*1.3+r.x*40.+p.z*5.)*.006*wi*p.z*p.z; p.y += cos(z*1.7+r.y*50.+p.x*9.)*.004*wi*p.z;
  var o: BO; let rel = t.xyz-F.kam.xyz; o.p = rel+schnitt(p*t.w, t.w, br, a, baeume[nr+BMAX], eb > 2u && eb < 7u); o.n = vec3f(co*nn.x-si*nn.y, si*nn.x+co*nn.y, nn.z); o.uv = uv*8.; o.e = eb; let rinde = eb > 2u && eb < 7u; let leer = !rinde && kahl(a); if (leer) { o.e = HLAUB+2u; } // kahle Zweige statt Blätter
  if (tonAn) { o.c = ton(t.xyz,r,a,rel.xy)*nn.w*1.27; let hl = herbstlaub(r, a); if (!rinde && hl.w > 0.) { o.c = mix(o.c, hl.c*nn.w*1.1, hl.w); o.w.y = hl.w; } if (leer) { o.c = vec3f(.98,.95,.92)*mix(.55, .95, nn.w)*(.80+.35*r.y); } o.w.x = schneeMenge(t.xy, t.z)*smoothstep(select(.10,.45,rinde), select(.75,.95,rinde), o.n.z)*select(1., .55, leer); } return o;
}
@vertex fn baumV(@location(0) lp: vec3f, @location(1) nn: vec4f, @location(2) uv: vec2f, @location(3) nr: u32, @location(4) e: vec4u) -> BV { return baumLicht(baumO(lp,nn,uv,e.x,nr,true)); }
@vertex fn baumSV(@location(0) lp: vec3f, @location(1) nn: vec4f, @location(2) uv: vec2f, @location(3) nr: u32, @location(4) e: vec4u) -> SV { let b = baumO(lp,nn,uv,e.x,nr,false); var o: SV; o.o = S.vp*vec4f(b.p,1.); o.uv = b.uv; o.e = b.e; return o; }
fn karteO(i: u32, nr: u32, tonAn: bool) -> BO { // ferne Bäume und Schattenwurf: eine Fläche zur Kamera
  let t = baeume[nr]; let r = zuf(t.xyz); let a = art(r); let rel = t.xyz-F.kam.xyz; let k = array<vec2f,6>(vec2f(-1,0),vec2f(1,0),vec2f(1,1),vec2f(-1,0),vec2f(1,1),vec2f(-1,1))[i];
  let b = select(.27,.58,a < NADEL)*breite(a, r); let sp = select(1.,-1.,r.z > .5);
  var bl = normalize(rel); if (S.blick.w > .5) { bl = S.blick.xyz; } let q = normalize(vec2f(bl.y,-bl.x)+1e-5); let hoch = normalize(vec3f(-bl.xy*bl.z*min(1.,abs(bl.z)*1.2), 1.)); let g = 1.+F.wald.z*smoothstep(.4,1.,length(rel)/F.wald.y);
  var o: BO; o.p = rel+(vec3f(q*k.x*b*g,0.)+hoch*k.y*.99)*t.w; o.uv = vec2f((f32(a%4u)+.5+k.x*sp*.496)*.25, (f32(a/4u)+1.-k.y*.99-.004)*.33203125); o.e = FERN; let e = vec3f(q*k.x,0.); o.n = normalize(e*.8-vec3f(bl.xy,0.)*.45+vec3f(0,0,.25+k.y*.75)); if (tonAn) { o.c = ton(t.xyz,r,a,rel.xy)*(.92+.14*k.y); let hl = herbstlaub(r, a); if (hl.w > 0.) { o.c = mix(o.c, hl.c*(.85+.14*k.y), hl.w); o.w.y = hl.w; } o.w.x = schneeMenge(t.xy, t.z)*select(.20, .55, a > NADEL-1u)*(.5+.5*k.y); } if (kahl(a)) { o.e = HLAUB+3u; o.c = vec3f(.98,.95,.92)*(.70+.3*r.y); } return o;
}
@vertex fn karteV(@builtin(vertex_index) i: u32, @location(3) nr: u32) -> BV { return baumLicht(karteO(i,nr,true)); }
@vertex fn karteSV(@builtin(vertex_index) i: u32, @location(3) nr: u32) -> SV { let b = karteO(i,nr,false); var o: SV; o.o = S.vp*vec4f(b.p,1.); o.uv = b.uv; o.e = b.e; return o; }
fn baumFarbe(v: BV, c: vec3f) -> vec4f { let g = vec3f(dot(c,vec3f(.3,.59,.11))); var f = mix(g, c, .92*(1.-min(v.w.y,1.)))*v.c; if (v.w.x > .003) { f = mix(f, vec3f(.80,.86,.95)*v.w.z*(.62+2.*g.g), v.w.x*smoothstep(0.,.35,v.w.x+g.g*2.2)); } return bunt(f*v.d.a+v.d.rgb); }
@fragment fn baumF(v: BV) -> @location(0) vec4f { let t = textureSample(blattT, laub, v.uv, v.e); let a = clamp((t.a-.42)/max(fwidth(t.a),.02)+.5, 0., 1.); if (a < .02) { discard; } var c = baumFarbe(v, t.rgb); c.a = a; return c; }
@fragment fn baumF1(v: BV) -> @location(0) vec4f { let t = textureSample(blattT, laub, v.uv, v.e); if (t.a < .42) { discard; } return baumFarbe(v, t.rgb); }
@fragment fn baumS(v: SV) { if (textureSample(blattT, laub, v.uv, v.e).a < .42) { discard; } }

/* ---------- Hecken: Körper für alle Entfernungen, nahe dazu Büschel aus derselben Blattzeichnung wie die Bäume ---------- */
fn heckenTon(a: u32, saat: f32, rel: vec2f) -> vec3f { // Art 0 Thuja und Eibe, 1 Hainbuche und Liguster, 2 Kirschlorbeer; wo das Luftbild grün ist, ein Stück zu dessen Ton hin
  var c = array<vec3f,3>(vec3f(.036,.072,.024), vec3f(.074,.128,.028), vec3f(.046,.104,.024))[min(a,2u)]*(.82+.42*saat); let f = foto(rel, vec2f(1.6,0.), vec2f(0.,1.6)); let g = vec3f(.3,.59,.11);
  return mix(c, f/max(dot(f,g),.01)*dot(c,g), .4*smoothstep(1.02,1.25,f.g/max(max(f.r,f.b),.002)));
}
fn heckenLicht(p: vec3f, n: vec3f) -> vec3f { let sh = schatten(p, n*.3+F.sonne.xyz*2.); let durch = max(dot(normalize(p),F.sonne.xyz),0.); return mix(F.ambU.rgb,F.ambO.rgb,n.z*.5+.5)*1.25+F.sonnF.rgb*(max(dot(n,F.sonne.xyz)*.78+.22,0.)+pow(durch,3.)*.3)*sh+lampe(p,n)*1.2; }
struct HK { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec4f, @location(2) @interpolate(flat) h: u32 }
@vertex fn heckeV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) h: u32, @builtin(instance_index) i: u32) -> HK { var a: HK; a.p = p+orte[i].xyz; a.o = S.vp*vec4f(a.p,1.); a.n = n; a.h = h; return a; }
fn heckenWand(q: vec2f, dx: vec2f, dy: vec2f, a: u32) -> f32 { let t = textureSampleGrad(blattT, glatt, q/2.4, HLAUB+1u, dx/2.4, dy/2.4).rgb; return array<f32,3>(t.r/.188, t.g/.253, t.b/.286)[min(a,2u)]; } // Helligkeit des Laubs, im Mittel 1
@fragment fn heckeF(v: HK) -> @location(0) vec4f {
  let w = v.p+F.kam.xyz; let wx = dpdx(v.p); let wy = dpdy(v.p); let d = length(v.p); let e = d*F.par.w; var n = normalize(v.n.xyz); let a = v.h&3u;
  let r = round(atan2(n.y,n.x)*1.2732395)*.7853982; let oben = n.z > .8; let U = select(vec3f(-sin(r),cos(r),0.), vec3f(1,0,0), oben); let V = select(normalize(vec3f(-n.xy*n.z,1.-n.z*n.z)+vec3f(0,0,1e-4)), vec3f(0,1,0), oben); // Zeichnung in einer von vier Richtungen auflegen: kaum verzerrt und ohne Schwimmen in Kurven
  let q = vec2f(dot(w,U), select(-w.z, w.y, oben)); let dx = vec2f(dot(wx,U), select(-wx.z, wx.y, oben)); let dy = vec2f(dot(wy,U), select(-wy.z, wy.y, oben)); let fein = 1.-smoothstep(.01,.06,e); let l = heckenWand(q, dx, dy, a);
  if (fein > 0.) { let s = .012; n = normalize(n-(U*(heckenWand(q+vec2f(s,0.),dx,dy,a)-l)-V*(heckenWand(q+vec2f(0.,s),dx,dy,a)-l))*.38*fein); }
  let gross = rausch(q*1.7+3.); let ton = rausch(q*.45+f32((v.h>>8u)&255u)); let innen = mix(1., smoothstep(.12,.9,l), .55); // tief im Laub ist es dunkler
  var f = heckenTon(a, f32((v.h>>8u)&255u)/255., v.p.xy)*mix(vec3f(.94,1.,.86), vec3f(1.10,1.02,1.), ton)*l*innen*(.84+.36*gross); let blatt = select(1.-smoothstep(F.ambO.w*.6, F.ambO.w*.95, d), 0., F.ambO.w <= 0.); f *= mix(1.08, .78, blatt)*(.42+.58*smoothstep(0.,.42,v.n.w)); if (a == 1u) { f = mix(f, dot(f,vec3f(.3,.59,.11))*vec3f(1.75,.95,.42), min(F.wet[2].y+F.wet[2].z,1.)*.8); } f = mix(f, schneeFarbe(w.xy, e)*(.55+.45*innen), schneeMenge(w.xy, w.z)*smoothstep(.25,.8,n.z));
  return fertig(f*heckenLicht(v.p, n), v.p);
}
@vertex fn laubV(@builtin(vertex_index) i: u32, @location(0) p: vec3f, @location(1) n: vec4f, @location(2) q: vec4u) -> BV { // q: Grösse (halbe Kante in 2 mm), Drehung, Art, Farbton
  let e = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i]; let rel = p-F.kam.xyz; let d = length(rel); let z = f32(q.y)/255.; let z2 = fract(z*37.7); let z3 = fract(z*91.3); let thuja = q.z == 0u;
  let N = normalize(n.xyz+(vec3f(z,z2,z3)-.5)*select(1.05,.8,thuja)); let U = normalize(cross(N, select(vec3f(0,0,1), vec3f(1,0,0), abs(N.z) > .92))); let W = cross(N, U); let w = select(z2*6.283, (z2-.5)*1.1, thuja); let ex = e.x*cos(w)-e.y*sin(w); let ey = e.x*sin(w)+e.y*cos(w); let g = f32(q.x)*.002*(1.-smoothstep(.75,1.,d/max(F.ambO.w,1.)));
  var b: BO; let r = U*ex+W*ey; b.p = rel+r*g; b.p += vec3f(sin(F.kam.w*1.7+p.x*2.+z*6.),cos(F.kam.w*2.1+p.y*2.),0.)*.006*n.w; b.n = n.xyz+r*.55+(vec3f(z3,z,z2)-.5)*.5; b.e = HLAUB; let feld = select(q.z, 3u, q.z == 1u && (q.w&1u) == 1u); b.uv = (vec2f(f32(feld&1u),f32(feld>>1u))+.5+e*.496)*.5; // Feld 3 ist Liguster, eine Spielart von 1
  b.c = heckenTon(q.z, f32(q.w)/255., rel.xy)/array<vec3f,4>(vec3f(.171,.252,.050),vec3f(.244,.310,.074),vec3f(.291,.334,.096),vec3f(.227,.275,.069))[feld]*(.86+.5*z3)*(.45+.55*smoothstep(0.,.42,n.w)); b.w = vec2f(schneeMenge(p.xy, p.z)*smoothstep(.3,.9,n.z), select(0., min(F.wet[2].y+F.wet[2].z,1.)*.8, q.z == 1u)); if (b.w.y > 0.) { b.c = mix(b.c, vec3f(1.75,.95,.42)*(.6+.5*z3), b.w.y); } return baumLicht(b);
}

/* ---------- Gras ---------- */
struct RV { @builtin(position) o: vec4f, @location(0) c: vec3f }
// Gebogene Halme nach den Formen aus modelle/gras.mjs, nah fünf Dreiecke je Halm, weiter weg drei. a: Ort, Wuchs; b: Farbe, Zufall
fn halm(hl: u32, t: f32, seite: f32, a: vec4f, b0: vec4f) -> RV {
  let blume = b0.w > 1.5 && hl == 0u; let b = vec4f(b0.rgb, fract(b0.w));
  if (blume) { // ein Stängel mit Köpfchen, immer zur Kamera gedreht
    let kopf = t > .6 || (t > .45 && t < .55); let qb = normalize(vec2f(-a.y,a.x)+vec2f(1e-4,0.)); let ho = a.w*1.35*(1.-.9*spurHalm(a.xy)); let hz0 = select(select(0.,.90,t > .2), select(.95,1.04,t > .99), kopf || t > .99); var pb = a.xyz+vec3f(qb*seite*max(select(.0014,.011,kopf), length(a.xyz)*F.par.w*.5), hz0*ho); pb.x += sin(F.kam.w*1.9+(a.x+F.kam.x)*.35)*.10*t*ho;
    if (length(pb.xy-F.fzg.xy) < F.fzg2.x) { pb.z -= ho*t*.75*(1.-unterFahrzeug(vec3f(pb.xy,F.fzg.z)))/max(F.fzg2.z,.01); }
    var r: RV; r.o = S.vp*vec4f(pb,1.); r.c = select(b.rgb*.9, select(vec3f(.72,.72,.66), vec3f(.78,.52,.03), b0.w > 3.5), t > .45)*.88*(licht(vec3f(0.,0.,1.), schatten(pb,vec3f(0,0,1)))+lampe(pb,vec3f(0.,0.,1.))); return r; }
  let z = hz2(vec2f(b.w*977.+f32(hl)*31.7, b.w*131.+f32(hl)*7.3)); let z2 = hz2(z*417.+3.); let nr = min(u32(fract(z.y*7.13+z2.x*3.1)*256.), 255u)*2u; let M = halmF[nr]; let T = halmF[nr+1u]; let d = length(a.xyz);
  let co = cos(z.x*6.283); let si = sin(z.x*6.283); let C = 2.*M.xyz-.5*T.xyz; let k0 = 2.*(1.-t)*t*C+t*t*T.xyz; let L = a.w*M.w*(.95+.75*z2.y); let ri = vec2f(co*T.x-si*T.y, si*T.x+co*T.y); let q = normalize(vec2f(-ri.y,ri.x)+vec2f(1e-4,0.));
  let wind = sin(F.kam.w*1.9+(a.x+F.kam.x)*.35+(a.y+F.kam.y)*.22)*.13+.05*sin(F.kam.w*5.+b.w*40.+f32(hl)); let br = max(.0030, d*F.par.w*.62)*(.8+.6*z2.x)*(1.-.45*t*t);
  let fuss = a.xyz+vec3f((z2.yx-.5)*F.gras.x*1.45+(z-.5)*F.gras.x*.5, -.010); let liegt = spurHalm(fuss.xy); var p = fuss+vec3f(co*k0.x-si*k0.y, si*k0.x+co*k0.y, max(k0.z,0.)*(1.-.93*liegt))*L; p += vec3f(q*seite*br+vec2f(wind,wind*.4)*t*t*L*(1.-liegt), -.05*smoothstep(.55,.9,liegt));
  let fz = p.xy-F.fzg.xy; if (length(fz) < F.fzg2.x) { p.z -= L*t*.75*(1.-unterFahrzeug(vec3f(p.xy,F.fzg.z)))/max(F.fzg2.z,.01); }
  let n = normalize(vec3f(ri*.55*t+q*(z.y-.5)*.8,1.)); let sh = schatten(p, vec3f(0,0,1)); let g = pow(max(dot(normalize(p),F.sonne.xyz),0.),4.)*.6*t; var c = b.rgb*mix(.40,1.50,smoothstep(.0,1.,t*.85+.08)); c *= mix(vec3f(.86,1.,.80), vec3f(1.22,1.06,.74), z2.x)*(.78+.44*z.y); if (z.x > .955) { c = dot(c,vec3f(.3,.59,.11))*vec3f(1.22,1.16,.60); } // einzelne dürre Halme
  var o: RV; o.o = S.vp*vec4f(p,1.); o.c = c*.88*(licht(n,sh)+F.sonnF.rgb*g*sh+lampe(p,vec3f(0.,0.,1.))); if (F.wet[0].w > 0. || F.hor.w > .0002) { let du = dunst(p); o.c = o.c*du.a+du.rgb; } return o;
}
@vertex fn grasNV(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec4f) -> RV { let v = array<u32,15>(0u,1u,2u,2u,1u,3u,2u,3u,4u,4u,3u,5u,4u,5u,6u)[i%15u]; return halm(i/15u, f32(v/2u)/3., select(f32(v%2u)*2.-1., 0., v == 6u), a, b); }
@vertex fn grasMV(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec4f) -> RV { let v = array<u32,9>(0u,1u,2u,2u,1u,3u,2u,3u,4u)[i%9u]; return halm(i/9u, f32(v/2u)/2., select(f32(v%2u)*2.-1., 0., v == 4u), a, b); }
@fragment fn grasF(v: RV) -> @location(0) vec4f { return bunt(v.c); }

/* ---------- Dreck hinter den Rädern (spuren.js) ----------
   Erde und Steine: unregelmässige Achtflächner, Gras: drei Halme. Staub: weiche Flecken, zur Kamera gedreht */
struct WV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) c: vec3f }
@vertex fn brockV(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec3f, @location(2) f: vec4f) -> WV {
  var o: WV; o.c = pow(f.rgb, vec3f(2.2)); let ca = cos(b.x); let sa = sin(b.x); let k = b.z*6.283; let ck = cos(k); let sk = sin(k); var p: vec3f; var n: vec3f;
  if (b.y > .5 && b.y < 1.5) { let j = i/3u; if (j > 2u) { return o; } let t = f32(i%3u); let w = f32(j)*2.1+k; let r = vec3f(cos(w), sin(w), .5+.4*f32(j)); let q = vec3f(-sin(w), cos(w), 0.); p = select(q*(t-.5)*.16, r, t > 1.5); n = normalize(cross(q, r)); }
  else { let fl = i/3u; let sg = vec3f(select(-1.,1.,(fl&1u) == 1u), select(-1.,1.,(fl&2u) == 2u), select(-1.,1.,(fl&4u) == 4u)); var E = array<vec3f,3>(vec3f(sg.x,0.,0.), vec3f(0.,sg.y,0.), vec3f(0.,0.,sg.z)); for (var j = 0; j < 3; j++) { let h = dot(E[j], vec3f(1.,2.7,7.3))+11.; E[j] = E[j]*(.50+.45*hz(vec2f(h, b.z*91.)))+(vec3f(hz(vec2f(h, b.z*53.)), hz(vec2f(h, b.z*37.)), hz(vec2f(h, b.z*71.)))-.5)*.75; } p = E[i%3u]*.62; n = normalize(cross(E[1]-E[0], E[2]-E[0])); n *= sign(dot(n, sg)); }
  let R = mat3x3f(vec3f(ca*ck, ca*sk, -sa), vec3f(-sk, ck, 0.), vec3f(sa*ck, sa*sk, ca)); o.p = a.xyz+R*p*a.w; o.n = R*n; o.o = S.vp*vec4f(o.p, 1.); return o; }
@fragment fn brockF(v: WV) -> @location(0) vec4f { let n = normalize(v.n); return fertig(v.c*mix(1.,.6,F.ecke[2].w)*(licht(n, schatten(v.p, n))+lampe(v.p, n))*.88, v.p); }
struct UV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) q: vec2f, @location(2) c: vec4f, @location(3) s: f32 }
@vertex fn staubV(@builtin(vertex_index) i: u32, @location(0) a: vec4f, @location(1) b: vec3f, @location(2) f: vec4f) -> UV { let q = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i]; let v = normalize(a.xyz); let r = normalize(cross(v, vec3f(0.,0.,1.))); let u = cross(r, v); var o: UV; o.p = a.xyz+(r*q.x+u*q.y)*a.w; o.q = q; o.c = vec4f(pow(f.rgb, vec3f(2.2)), b.y); o.s = b.x; o.o = S.vp*vec4f(o.p, 1.); return o; }
@fragment fn staubF(v: UV) -> @location(0) vec4f { let r = length(v.q); let a = v.c.a*smoothstep(1.,.15,r)*(.55+.9*rausch(v.q*2.3+v.s*40.)); if (a < .004) { discard; } let c = bunt(v.c.rgb*licht(vec3f(0.,0.,1.), schatten(v.p, vec3f(0.,0.,1.)))*.9).rgb; let al = min(a, .8); return vec4f(c*al, al); }

/* Blut (blut.js): Tropfen in der Luft (m.w < 0) und Flecken am Boden, als Viereck aus Mitte m und den Achsen a und b. a.w Deckkraft, b.w wie trocken */
struct LV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) q: vec2f, @location(2) @interpolate(flat) s: vec3f, @location(3) @interpolate(flat) n: vec3f, @location(4) @interpolate(flat) z: f32 }
@vertex fn blutV(@builtin(vertex_index) i: u32, @location(0) m: vec4f, @location(1) a: vec4f, @location(2) b: vec4f) -> LV { let q = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i]; var o: LV; o.p = m.xyz+a.xyz*q.x+b.xyz*q.y; o.q = q; o.s = vec3f(m.w, a.w, b.w); let n = normalize(cross(a.xyz, b.xyz)); o.n = n*select(-1., 1., n.z >= 0.); o.z = length(a.xyz)/max(length(b.xyz), 1e-4); o.o = S.vp*vec4f(o.p*select(.993, 1., m.w < 0. && m.w != -2.), 1.); return o; } // Flecken rücken der Kamera etwas entgegen, sonst stösst der Boden hindurch
fn wfF(v: LV, r: f32) -> vec4f { /* waffen.js: -2 Einschuss, -3 Mündungsfeuer, -4 Leuchtspur und Funken */ if (r > 1.) { discard; }
  if (v.s.x > -2.5) { let z = rausch(v.q*3.1+v.s.z*7.); let a = max(1.-smoothstep(.30, .46, r+.14*z), .42*(1.-smoothstep(.35, .95, r+.35*z))); let c = mix(vec3f(.30,.28,.26), vec3f(.012), 1.-smoothstep(.26, .5, r))*(licht(v.n, 1.)+lampe(v.p, v.n)); return vec4f(fertig(c, v.p).rgb*a, a); }
  if (v.s.x > -3.5) { let w = atan2(v.q.y, v.q.x); let st = .42+.34*pow(abs(cos(w*2.5+v.s.z)), 3.)+.16*rausch(vec2f(w*3.+v.s.z*5., 1.)); let k = clamp(1.-r/st, 0., 1.); return vec4f(vec3f(1.9,1.25,.55)*k*k*1.6+vec3f(1.2,1.1,.9)*smoothstep(.5, 1., k), 0.); }
  let k = (1.-v.q.y*v.q.y)*(1.-v.q.x*v.q.x); return vec4f(vec3f(1.7,1.15,.55)*k*v.s.y, 0.); }
@fragment fn blutF(v: LV) -> @location(0) vec4f { let r = length(v.q); if (v.s.x < -1.5) { return wfF(v, r); } if (v.s.x < 0.) { if (r > 1.) { discard; } return vec4f(fertig(vec3f(.12,.004,.005)*(licht(vec3f(0.,0.,1.), 1.)+lampe(v.p, vec3f(0.,0.,1.)))*(1.25-.6*r), v.p).rgb, 1.); }
  let w = v.q*vec2f(v.z, 1.); let f = .96-r-.42*rausch(w*2.1+v.s.x*13.)*smoothstep(.1, .7, r)-.20*rausch(w*6.3+v.s.x*29.)*smoothstep(.0, .5, r); let a = smoothstep(0., .09, f)*v.s.y; if (a < .01) { discard; } let dick = smoothstep(.02, .5, f); let tr = v.s.z;
  let n = normalize(v.n+.05*(1.-tr)*(vec3f(rausch(w*3.+v.s.x), rausch(w*3.1+v.s.x+9.), .5)-.5)); let sh = schatten(v.p, n); var c = mix(mix(vec3f(.115,.004,.005), vec3f(.050,.002,.003), dick), mix(vec3f(.075,.012,.009), vec3f(.030,.005,.004), dick), tr)*(licht(n, sh)+lampe(v.p, n));
  let e = normalize(v.p); let gl = (1.-tr)*dick; c += gl*(F.ambO.rgb*(.03+.5*pow(1.-max(dot(-e, n), 0.), 5.))+F.sonnF.rgb*sh*.5*pow(max(dot(reflect(e, n), F.sonne.xyz), 0.), 90.)); let al = a*mix(.80, .96, dick); return vec4f(fertig(c, v.p).rgb*al, al); }

/* ---------- Fahrzeuge ---------- */
struct FV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) c: vec4f, @location(3) m: vec3f, @location(4) l: vec3f, @location(5) @interpolate(flat) sd: u32 }
/* Schäden (schaden.js): je Platz drei Matrizen mit sechs Beulen, jede [Ort, Radius] und [Weg des Blechs, bei der ersten dazu die kaputten Lichter]. beule drückt eine Ecke ein, kaputt macht Falten, Kratzer und dunkle Lampen */
struct Beul { p: vec3f, n: vec3f }
fn beule(p: vec3f, n: vec3f, nr: u32) -> Beul { var o = Beul(p, n); if (nr == 0u) { return o; } for (var i = 0u; i < 6u; i++) { let D = dinge[SDVON+nr*3u+i/2u].m; let j = (i&1u)*2u; let A = D[j]; let B = D[j+1u].xyz; if (A.w <= 0.) { break; } let u = (p-A.xyz)/A.w; let q = dot(u,u); if (q >= 1.) { continue; } let f = (1.-q)*(1.-q)*(.80+.24*sin(p.x*13.+p.z*9.+p.y*5.)*sin(p.y*17.-p.z*12.)); o.p += B*f; let g = -4.*(1.-q)*u/A.w; o.n -= g*dot(B,o.n)/max(.3, 1.+dot(B,g)); } o.n = normalize(o.n+vec3f(1e-6)); return o; }
fn schadenHier(l: vec3f, nr: u32, weit: f32) -> f32 { var s = 0.; for (var i = 0u; i < 6u; i++) { let D = dinge[SDVON+nr*3u+i/2u].m; let j = (i&1u)*2u; let A = D[j]; if (A.w <= 0.) { break; } let u = (l-A.xyz)/(A.w*weit); s += max(0., 1.-dot(u,u))*length(D[j+1u].xyz); } return s; }
fn kaputt(v0: FV) -> FV { var v = v0; if (v.sd == 0u) { return v; } let art = v.m.z; let l = v.l; let li = u32(dinge[SDVON+v.sd*3u].m[1].w+.5); if ((art > 4.5 && art < 7.5) || (art > 9.5 && art < 13.)) { let seite = select(select(8u, 4u, l.y > 0.), select(2u, 1u, l.y > 0.), l.x > 0.); if ((li & seite) != 0u) { v.m = vec3f(.05, .35+.4*rausch(vec2f(l.y*40.,l.z*40.)), 0.); v.c = vec4f(vec3f(.03,.032,.035)+.10*step(.72, rausch(vec2f(l.y*70.+l.x*30.,l.z*70.))), v.c.a); return v; } }
  if (art > 1.5) { return v; } let s = schadenHier(l, v.sd, 1.05); if (s < .012) { return v; } let k = min(1., s*6.); // Knicke: Blech bleibt zwischen den Falten eben, darum Zellen statt weicher Wellen
  let q = l*vec3f(3.6,4.6,5.2)+vec3f(rausch(l.yz*7.), rausch(l.xz*7.), rausch(l.xy*7.))*.5; let z = floor(q); var a = 9.; var b = 9.; var c = vec3f(0.); for (var x = -1; x < 2; x++) { for (var y = -1; y < 2; y++) { for (var w = -1; w < 2; w++) { let e = z+vec3f(f32(x),f32(y),f32(w)); let h = vec3f(hz2(e.xy+e.z*17.3), hz(e.yz+e.x*9.1)); let d = distance(q, e+h); if (d < a) { b = a; a = d; c = h; } else if (d < b) { b = d; } } } }
  let falz = 1.-smoothstep(0., .22, b-a); v.n = normalize(normalize(v.n)+(c-.5)*k*.44); let kr = smoothstep(.66,.80, rausch(vec2f((l.x+l.y)*5., l.z*170.+l.x*20.))*.5+rausch(vec2f((l.x-l.y)*11.,l.z*7.))*.5+k*.08)*k; v.c = vec4f(mix(v.c.rgb*(1.-.30*k), vec3f(.17,.172,.175), max(kr*.85, falz*k*.10)), v.c.a*(1.-.25*k-.22*falz*k)); v.m = vec3f(v.m.x*(1.-.6*k), max(v.m.y, .66*k), v.m.z); return v; }
fn sprung(v: FV) -> f32 { if (v.sd == 0u) { return 0.; } let s = schadenHier(v.l, v.sd, 1.9); if (s < .05) { return 0.; } let q = vec2f(v.l.y+v.l.x*.35, v.l.z+v.l.x*.45)*mix(7., 15., min(1., s*3.)); let z = floor(q); var a = 9.; var b = 9.; for (var i = -1; i < 2; i++) { for (var j = -1; j < 2; j++) { let c = z+vec2f(f32(i),f32(j)); let d = length(q-c-hz2(c)); if (d < a) { b = a; a = d; } else if (d < b) { b = d; } } } return min(1., s*6.)*(.75*(1.-smoothstep(.0,.07+length(v.p)*F.par.w*12.,b-a))+.16); } // gesprungenes Glas
@vertex fn fzgV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) c: vec4f, @location(3) m: vec4f, @builtin(instance_index) i: u32) -> FV { // m.w: Gewicht zwischen zwei Gelenken (Beine)
  let g = u32(round(n.w*32767.)); let a = array<u32,6>(0u,1u,2u,0u,4u,5u)[g]; let b = array<u32,6>(1u,2u,3u,4u,5u,6u)[g]; var M = dinge[i+a].m; if (m.w > .004) { let w = min(m.w*255./240., 1.); M = M*(1.-w)+dinge[i+b].m*w; }
  let U = dinge[i].m; let nr = u32(U[3].w*.5+.01); let mit = U[3].w-2.*f32(nr); let be = beule(p, n.xyz, nr); var o: FV; o.p = (M*vec4f(be.p,1.)).xyz; o.o = S.vp*vec4f(o.p,1.); o.n = (M*vec4f(be.n,0.)).xyz; o.c = vec4f(c.rgb*c.rgb, c.a); o.m = vec3f(m.xy, m.z*255.); o.l = p; o.sd = nr | select(0u, 256u, mit > .5);
  if (o.m.z > 8.5 && o.m.z < 9.5) { o.c = vec4f(o.c.rgb*2.*vec3f(U[0].w,U[1].w,U[2].w), c.a); o.m.z = 1.; } else if (mit < .5 && o.m.z > 4.5 && o.m.z < 6.5) { o.m.z = 0.; } if (mit > .5 && abs(o.m.z-2.) < .1) { o.m.z = 2.25; } else if (mit < .5 && o.m.z > 16.5) { o.m.z = 0.; } // Glas des eigenen Fahrzeugs: darauf liegen Tropfen
  return o; // Art 9: Lack des einzelnen Autos, steht in der untersten Zeile der Matrix. Abgestellte haben kein Licht
}
// Figuren: Platz i trägt die Farben (Jacke, Hose, Haar, Haut), danach je Gelenk eine Matrix
struct FigV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) c: vec4f, @location(3) m: vec3f, @location(4) l: vec3f, @location(5) u: vec3f, @location(6) @interpolate(flat) art: f32 }
@vertex fn figV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) c: vec4f, @location(3) m: vec4f, @location(4) j: vec4u, @location(5) w: vec4f, @location(6) u: vec2f, @builtin(instance_index) i: u32) -> FigV {
  let M = dinge[i+1u+j.x].m*w.x+dinge[i+1u+j.y].m*w.y+dinge[i+1u+j.z].m*w.z+dinge[i+1u+j.w].m*w.w; var a: FigV; let mp = M*vec4f(p,1.); a.p = mp.xyz; a.o = S.vp*vec4f(a.p,1.); a.n = (M*vec4f(n.xyz,0.)).xyz; var f = c.rgb*c.rgb; var art = round(m.z*255.);
  let T = dinge[i].m; let wahl = u32(T[0].w); let teil = u32(round(m.w*255.)); if (teil >= 128u && ((wahl>>(teil-128u)) & 1u) == 0u) { a.o = vec4f(2.,2.,2.,1.); return a; } // Leute zu Fuss: was diese Person nicht trägt
  if (art > 19.5) { let nr = u32(art)-20u; if (nr < 4u) { f *= 2.*T[nr].rgb; art = select(select(4., 0., art > 21.5), 8., art > 22.5); } else { let c4 = leutTeil(nr, wahl, T[0].rgb, T[1].rgb, T[3].rgb, vec3u(u32(T[1].w), u32(T[2].w), u32(T[3].w))); f *= 2.*c4.rgb; art = c4.w; } } a.c = vec4f(f, c.a); a.m = vec3f(m.xy, mp.w-1.); a.art = art; a.l = p; a.u = vec3f(u, select(m.w*255.-1., -1., teil >= 128u)); return a;
}
// Leute zu Fuss (passanten.js): viele auf einmal. Die Haltungen liegen fertig gerechnet in dinge (a und b, dazwischen t), o ist Ort und Kurs, w1 bis w3 sind Auswahl der Teile und Farben, g ist t und Grösse
fn leutFarbe(x: u32) -> vec3f { let c = unpack4x8unorm(x).rgb; return c*c; }
fn leutTeil(nr: u32, wahl: u32, jacke: vec3f, hose: vec3f, haut: vec3f, c: vec3u) -> vec4f { switch nr { case 4u: { if (((wahl>>14u) & 1u) == 1u) { return vec4f(haut, 8.); } return vec4f(jacke, 4.); } case 5u: { if (((wahl>>15u) & 1u) == 1u) { return vec4f(haut, 8.); } return vec4f(hose, 4.); } case 6u: { return vec4f(leutFarbe(c.x), 4.); } case 7u: { return vec4f(leutFarbe(c.y), 0.); } default: { return vec4f(leutFarbe(c.z), 0.); } } } // Unterarm, Unterbein, Rock, Tasche, Schuh
@vertex fn leutV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) c: vec4f, @location(3) m: vec4f, @location(4) j: vec4u, @location(5) w: vec4f, @location(7) o: vec4f, @location(8) w1: vec4u, @location(9) w2: vec4u, @location(10) w3: vec2u, @location(11) g: vec2f) -> FigV {
  var a: FigV; let teil = u32(round(m.w*255.)); if (teil >= 128u && ((w1.z>>(teil-128u)) & 1u) == 0u) { a.o = vec4f(2.,2.,2.,1.); return a; }
  let M = (dinge[w1.x+j.x].m*w.x+dinge[w1.x+j.y].m*w.y+dinge[w1.x+j.z].m*w.z+dinge[w1.x+j.w].m*w.w)*(1.-g.x)+(dinge[w1.y+j.x].m*w.x+dinge[w1.y+j.y].m*w.y+dinge[w1.y+j.z].m*w.z+dinge[w1.y+j.w].m*w.w)*g.x;
  let q = (M*vec4f(p,1.)).xyz*g.y; let s = sin(o.w); let k = cos(o.w); let nn = (M*vec4f(n.xyz,0.)).xyz; a.p = o.xyz+vec3f(s*q.x-k*q.y, k*q.x+s*q.y, q.z); a.n = vec3f(s*nn.x-k*nn.y, k*nn.x+s*nn.y, nn.z); a.o = S.vp*vec4f(a.p,1.);
  var f = c.rgb*c.rgb; var art = round(m.z*255.); if (art > 19.5) { let nr = u32(art)-20u; if (nr < 4u) { f *= 2.*leutFarbe(array<u32,4>(w1.w, w2.x, w2.y, w2.z)[nr]); art = array<f32,4>(4., 4., 0., 8.)[nr]; } else { let c4 = leutTeil(nr, w1.z, leutFarbe(w1.w), leutFarbe(w2.x), leutFarbe(w2.z), vec3u(w2.w, w3.x, w3.y)); f *= 2.*c4.rgb; art = c4.w; } }
  a.c = vec4f(f, c.a); a.m = vec3f(m.xy, 0.); a.art = art; a.l = p; a.u = vec3f(0., 0., -1.); return a; }
@fragment fn figF(v: FigV) -> @location(0) vec4f { return figC(v); }
@fragment fn figR(v: FigV) -> @location(0) vec4f { if (length(v.p) < mix(mix(.34, .22, clamp(v.m.z,0.,1.)), .06, clamp(v.m.z-1.,0.,1.))) { discard; } return figC(v); } // eigene Schulter im Auto aus eigener Sicht. m.z: 1 Oberarm, 2 Unterarm (amArm in figur.js). Der Unterarm bleibt: In flachen Autos kommt er beim Lenken dicht ans Auge, vorher schwebte dort nur die Hand
@fragment fn figZ(v: FigV) -> @location(0) vec4f { if (length(v.p) < .7 && dot(v.n,v.p) > 0.) { discard; } return figC(v); } // auf dem Zweirad: Innenseiten weg, sonst sieht man beim Blick zur Seite von oben in den Kragen
@fragment fn figS(v: FigV) -> @location(0) vec4f { if (length(v.p) < .62 || (dot(v.n,v.p) > 0. && length(v.p) < .9)) { discard; } return figC(v); } // Velo und E-Bike beim Blick zur Seite: Das Auge ist dicht an der Brust, darum ohne Oberkörper
fn figC(v: FigV) -> vec4f { let t = textureSample(figT, laub, v.u.xy, i32(max(round(v.u.z),0.))).rgb; var q: FV; q.o = v.o; q.p = v.p; q.n = v.n; q.c = vec4f(select(v.c.rgb, v.c.rgb*t, v.u.z > -.5), v.c.a); q.m = vec3f(v.m.xy, v.art); q.l = v.l; let V = normalize(v.p); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } return fertig(schattiere(q, V, v.p.z-max(v.l.z,0.)).rgb+q.c.rgb*lampe(v.p,n), v.p); }
/* ---------- Tiere ----------
   TIG: je Art acht vec4 mit den Gelenken aus modelle/tiere.json (haupt.js baut sie ein): 0 und 1 Vorderbein (Schulter, Knie | Fessel), 1 und 2 Hinterbein (Fessel | Hüfte, Sprunggelenk), 3 Hals (Ansatz, Genick), 4 Schwanz und Tiefe im Liegen, 5 Winkel der gefalteten Beine, 6 Spreizen im Liegen, Grasen, 7 Maul, Höhe
   Ecke: p.w = Werkstoff*8+Teil (0–3 Beine, 4 Hals, 5 Schwanz, 6 Rumpf), g = Verdeckung und Gewichte der drei Gelenke. Gleiche Rechnung wie haltung() in modelle/tiere.mjs */
struct TierV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) l: vec3f, @location(3) ao: f32, @location(4) @interpolate(flat) w: vec4f, @location(5) ln: vec3f }
fn tdr(p: vec3f, m: vec2f, w: f32) -> vec3f { let c = cos(w); let s = sin(w); let q = p.xz-m; return vec3f(m.x+q.x*c-q.y*s, p.y, m.y+q.x*s+q.y*c); }
fn twk(a: f32) -> f32 { return atan2(sin(a), cos(a)); }
fn tierBein(a: u32, hint: bool, i: u32, ph: f32, A: f32, li: f32, re: f32, gr: f32) -> vec3f { // Winkel an Schulter, Knie und Fessel
  let t0 = TIG[a*8u+select(0u,2u,hint)]; let P0 = t0.xy; let P1 = t0.zw; let t1 = TIG[a*8u+1u]; let P2 = select(t1.xy, t1.zw, hint); let h = TIG[a*8u+7u].z;
  let f = fract(ph+array<f32,4>(.25,.75,0.,.5)[i]+array<f32,4>(.25,.25,0.,0.)[i]*re); let d = .62-.24*re; let steht = f < d; let u = select((f-d)/(1.-d), f/d, steht); let sw = select(sin(u*3.14159265), 0., steht); let dx = select(A*(2.*u*u*(3.-2.*u)-1.), A*(1.-2.*u), steht); let st = min(1., A/(h*.12)); let dz = sw*h*(.075+.10*re)*st;
  let D = P2+vec2f(dx+gr*h*array<f32,4>(.14,-.05,-.07,.05)[i],dz)-P0; let U = P1-P0; let W = P2-P1; let l1 = length(U); let l2 = length(W); let dl = length(D); let dd = clamp(dl, abs(l1-l2)+.01, (l1+l2)*.9995); let D0 = P2-P0; let sg = select(-1., 1., U.x*D0.y-U.y*D0.x >= 0.); let an = acos(clamp((l1*l1+dd*dd-l2*l2)/(2.*l1*dd), -1., 1.));
  var w1 = twk(atan2(D.y,D.x)-sg*an-atan2(U.y,U.x)); let K = tdr(vec3f(P1.x,0.,P1.y), P0, w1); let Z = P0+D/max(dl,1e-4)*dd; let wu = twk(atan2(Z.y-K.z,Z.x-K.x)-atan2(W.y,W.x)); var w2 = wu-w1; var w3 = -wu-sw*st*(.55+.25*re);
  let L = TIG[a*8u+5u]; let q = select(L.xy, L.zw, hint); return mix(vec3f(w1,w2,w3), vec3f(q, select(-.5,-.1,hint)), li); }
@vertex fn tierV(@location(0) p: vec4i, @location(1) nr: vec4f, @location(2) g: vec4f, @location(4) o: vec4f, @location(5) b: vec4f, @location(6) h: vec4f, @location(7) k: vec4f) -> TierV {
  var a: TierV; let code = u32(round(h.w*255.)); let ra = code & 7u; let art = select(select(2u,1u,ra < 5u), 0u, ra < 3u); let teil = u32(p.w) & 7u; let stoff = u32(p.w) >> 3u; let T4 = TIG[art*8u+4u]; let T6 = TIG[art*8u+6u]; let T3 = TIG[art*8u+3u];
  if ((stoff == 2u && (code & 16u) == 0u) || ((stoff == 4u || stoff == 5u) && (code & 8u) == 0u)) { a.o = vec4f(2.,2.,2.,1.); return a; } // ohne Hörner, ohne Glocke
  let l = vec3f(p.xyz)/4000.; var q = l; var n = vec3f(nr.xy, 1.-abs(nr.x)-abs(nr.y)); if (n.z < 0.) { n = vec3f((1.-abs(n.yx))*select(vec2f(-1.), vec2f(1.), n.xy >= vec2f(0.)), n.z); } n = normalize(n); a.ln = n; let zeit = F.kam.w; let sa = k.y; let nl = vec2f(0.);
  if (teil < 4u) { let hint = teil > 1u; let L5 = TIG[art*8u+5u]; let sl = sin(sa*vec3f(37.,53.,71.)+f32(teil)*vec3f(2.1,1.3,2.9)); let W = mix(tierBein(art, hint, teil, b.z, b.w, h.y, h.z, h.x), vec3f(select(L5.xy, L5.zw, hint)*(.20+.12*sl.xy)+vec2f(sl.z*.16,0.), sl.x*.25), k.w)*vec3f(g.y, g.z*g.y, g.w*g.y); let t0 = TIG[art*8u+select(0u,2u,hint)]; let t1 = TIG[art*8u+1u]; q = tdr(tdr(tdr(q, select(t1.xy,t1.zw,hint), W.z), t0.zw, W.y), t0.xy, W.x); n = tdr(n, nl, W.x+W.y+W.z); q.y += select(1.,-1.,(teil & 1u) == 1u)*select(T6.x,T6.y,hint)*g.y*h.y; }
  else if (teil == 4u) { let rupf = sin(zeit*3.1+sa*50.)*sin(zeit*.9+sa*20.)*.05*h.x; let nk = sin(b.z*12.566)*.05*min(1., b.w*4.)*(1.-h.x); let w2 = T6.w*h.x*g.z+(rupf*1.6-nk*.5)*g.z; let w1 = (T6.z*h.x+rupf+nk-.30*h.y*(1.-h.x)+.25*h.z-(.30+.22*sin(sa*29.))*k.w)*g.y; q = tdr(q, T3.zw, w2); let re = normalize(T3.zw-T3.xy)*T4.w*h.x*g.y; q = tdr(q+vec3f(re.x,0.,re.y), T3.xy, w1); q.z -= TIG[art*8u+7u].w*h.x*g.y; n = tdr(n, nl, w1+w2);
    let w = ((k.x*2.6-1.3)*(1.-k.w)+.30*k.w*sign(sin(b.y)))*g.y; let c = cos(w); let s = sin(w); q = vec3f(T3.x+(q.x-T3.x)*c+q.y*s, q.y*c-(q.x-T3.x)*s, q.z); n = vec3f(n.x*c+n.y*s, n.y*c-n.x*s, n.z); // Kopf zur Seite, rechts positiv
    if (stoff == 5u) { q.x += (1.-k.w)*sin(zeit*5.+sa*30.)*.012*(h.x+min(1.,b.w*5.)); } }
  else if (teil == 5u) { let w = (sin(zeit*1.7+sa*40.)*.30*smoothstep(.1,.8,sin(zeit*.31+sa*77.))+sin(zeit*2.3+sa*9.)*.05)*g.y*(1.-k.w); let c = cos(w); let s = sin(w); let z = q.z-T4.y; q = vec3f(q.x, q.y*c+z*s, T4.y+z*c-q.y*s); n = vec3f(n.x, n.y*c+n.z*s, n.z*c-n.y*s); let r = -.75*h.z*g.y; q = tdr(q, T4.xy, r); n = tdr(n, nl, r); if (h.y > .01) { q = tdr(q, T4.xy, -.45*h.y*g.y); q.z = max(q.z, T4.z*h.y+.02); } }
  if (teil > 3u) { q.z += abs(sin(b.z*6.2832))*b.w*.035; } q.z -= T4.z*h.y; if (h.y < .02 && teil > 3u) { q.y *= 1.+.006*(1.-k.w)*sin(zeit*1.9+sa*60.); }
  let gr = .8+.4*k.z; let S1 = sin(o.w); let C1 = cos(o.w); let vo = vec3f(S1*cos(b.x), C1*cos(b.x), sin(b.x)); let le = normalize(vec3f(-C1*cos(b.y), S1*cos(b.y), sin(b.y))); let ob = normalize(cross(vo, le)); let l2 = cross(ob, vo); let M = mat3x3f(vo, l2, ob);
  a.p = o.xyz+M*(q*gr); a.o = S.vp*vec4f(a.p,1.); a.n = M*n; a.l = l; a.ao = g.x; a.w = vec4f(f32(stoff), f32(ra), sa, f32(art)); return a;
}
struct Fell { c: vec3f, ra: f32, me: f32 }
fn maulRaum(l: vec3f, ra: i32) -> vec3f { let i = select(select(2,1,ra < 5), 0, ra < 3)*8; let maul = TIG[i+7]; let ge = TIG[i+3].zw; let kl = length(maul.xy-ge); let ka = (maul.xy-ge)/kl; return vec3f(dot(l.xz-ge,ka)/kl, (ka.x*(l.z-ge.y)-ka.y*(l.x-ge.x))/kl, length(l-vec3f(maul.x,0.,maul.y))/maul.z); } // längs des Kopfs, zum Nasenrücken, Abstand vom Maul
fn zotte(p: vec2f) -> vec2f { // Wolle: Zotten als Zellen. x Wölbung, y Abstand zur nächsten (Furche)
  let g = floor(p); var a = 9.; var b = 9.; for (var i = -1; i < 2; i++) { for (var j = -1; j < 2; j++) { let z = g+vec2f(f32(i), f32(j)); let h = fract(sin(vec2f(dot(z,vec2f(127.1,311.7)), dot(z,vec2f(269.5,183.3))))*43758.5453); let d = z+.15+.7*h-p; let e = dot(d,d); if (e < a) { b = a; a = e; } else if (e < b) { b = e; } } } return vec2f(1.-a, sqrt(b)-sqrt(a)); }
fn wolle(l: vec3f, n: vec3f) -> vec2f { // auf der Seite hängen die Zotten, oben und vorn sind sie runder
  let w = (rausch(l.xz*13.+l.yy*9.)-.5)*1.1+(rausch(l.xz*55.+l.yy*47.)-.5)*.75; let m = pow(abs(n), vec3f(4.)); let s = zotte(vec2f(l.x*50.+w*1.7+l.z*9., l.z*19.+w)); let o = zotte(vec2f(l.x*31.+w, l.y*44.+w*1.4)+7.); let v = zotte(vec2f(l.y*30.+w, l.z*42.+w*1.5)+19.); return (s*m.y+o*m.z+v*m.x)/(m.x+m.y+m.z); }
fn wollHoehe(l: vec3f, n: vec3f) -> f32 { let zo = wolle(l, n); return zo.x*.0065+smoothstep(-.05,.45,zo.y)*.0045+rausch(l.xz*vec2f(170.,60.)+l.yy*90.)*.0010; }
fn nackt(ku: f32, kv: f32, dm: f32) -> f32 { return smoothstep(.17,.24, ku-2.*max(-kv-.17,0.))*smoothstep(.46,.40,dm); } // Gesicht des Schafs, ohne Wolle
fn fell(l: vec3f, n: vec3f, stoff: i32, ra: i32, sa: f32) -> Fell { // Farbe an einer Stelle des Körpers. Rassen wie TIRASSE in tiere.js
  var o: Fell; o.ra = .78; o.me = 0.; let maul = TIG[select(select(2,1,ra < 5), 0, ra < 3)*8+7]; let H = maul.z; let dm = length(l-vec3f(maul.x,0.,maul.y))/H; let ge = TIG[select(select(2,1,ra < 5), 0, ra < 3)*8+3].zw; let ka = normalize(maul.xy-ge); let kl = length(maul.xy-ge); let ku = dot(l.xz-ge, ka)/kl; let kv = (ka.x*(l.z-ge.y)-ka.y*(l.x-ge.x))/kl; let kopf = smoothstep(.36,.24,length((l-vec3f(maul.x-.17*H,0.,maul.y+.14*H))*vec3f(1.,.8,1.))/H); let zh = l.z/H; let huf = 1.-smoothstep(.050,.062,zh);
  let fl = rausch(l.xz*2.1/H*1.43+vec2f(sa*91.,sa*37.)+l.yy*vec2f(1.3,.7))*.62+rausch(l.xz*5.3/H*1.43+vec2f(sa*17.,sa*53.)+l.yy*2.1)*.38; let sq = vec2f(l.x*.8+l.z*.6, l.z*.8-l.x*.6)/H; let str = (rausch(sq*vec2f(26.,190.)+l.yy*31.)*.6+rausch(sq*vec2f(60.,420.)+l.yy*57.)*.4-.5); let hell = .88+.24*sa;
  if (stoff == 1) { o.c = vec3f(.012,.009,.008); o.ra = .10; if (ra > 2) { let q = vec2f(ku-.325, kv-.104)/vec2f(.030,.011); o.c = mix(o.c, select(vec3f(.42,.17,.03), vec3f(.30,.21,.09), ra < 5), smoothstep(.8,1.3,length(q))); } return o; } // Schaf und Ziege: heller Augapfel, quere Pupille
  if (stoff == 2) { o.c = mix(vec3f(.52,.46,.36), vec3f(.07,.06,.055), smoothstep(.55,1.,(l.z-H*.98)/(H*.18))); o.ra = .42; if (ra > 4) { o.c = vec3f(.13,.105,.085)*(.8+.4*rausch(vec2f(length(l.xz)*90.,1.))); } return o; }
  if (stoff == 4) { o.c = vec3f(.055,.026,.014); o.ra = .55; return o; }
  if (stoff == 5) { o.c = select(vec3f(.30,.24,.17), vec3f(.55,.40,.17), ra > 2); o.ra = .42; o.me = .85; return o; }
  if (stoff == 6) { o.c = vec3f(.82,.56,.03); o.ra = .5; return o; }
  if (stoff == 8) { o.c = mix(vec3f(.60,.40,.31), vec3f(.55,.22,.13), smoothstep(.375,.345,zh)); if (ra > 2) { o.c = vec3f(.52,.33,.26); } o.ra = .6; return o; }
  if (stoff == 7 && ra != 3 && ra != 4) { let q = smoothstep(.66,.56,zh+str*.05); let r = array<vec3f,8>(vec3f(.24,.145,.080), vec3f(.62,.56,.48), vec3f(.55,.52,.47), vec3f(.56,.51,.42), vec3f(.10,.07,.05), vec3f(.40,.33,.26), vec3f(.28,.128,.050), vec3f(.66,.62,.55)); let u = array<vec3f,3>(vec3f(.040,.024,.016), vec3f(.68,.63,.55), vec3f(.66,.62,.56)); o.c = r[ra]*(1.+str*.6)*hell; if (ra < 3) { o.c = mix(o.c, u[ra]*(1.+str*.9), q); } if (ra == 6) { o.c = mix(o.c, vec3f(.03,.022,.018), smoothstep(-.62,-.66,l.x/H+str*.05)); } o.ra = .85; return o; } // Schwanz mit Quaste
  if (stoff == 3) { let r = array<vec3f,8>(vec3f(.19,.115,.065), vec3f(.30,.125,.050), vec3f(.035,.031,.030), vec3f(.60,.54,.46), vec3f(.045,.033,.028), vec3f(.40,.36,.31), vec3f(.26,.22,.19), vec3f(.66,.62,.55)); let i = array<vec3f,8>(vec3f(.29,.140,.066), vec3f(.50,.27,.18), vec3f(.13,.085,.075), vec3f(.58,.42,.34), vec3f(.13,.085,.07), vec3f(.55,.48,.41), vec3f(.44,.39,.34), vec3f(.60,.40,.33)); o.c = mix(r[ra], i[ra], smoothstep(.15,.6,dot(n,vec3f(.80,.1,.58))))*(1.+str*.7)*hell; return o; } // Ohr: innen rötlich
  if (ra == 0) { // Braunvieh: graubraun, vorn und an den Beinen dunkler, helles Maul mit dunkler Nase
    let warm = mix(vec3f(.225,.112,.052), vec3f(.235,.168,.110), sa); var c = warm*(1.+str*.55+(fl-.5)*.55); let creme = vec3f(.66,.475,.300);
    let vorn = smoothstep(.12,.42,l.x/H)*smoothstep(.46,.62,zh); c *= 1.-.50*vorn*(1.-kopf)*(.75+.5*fl); // Schulter und Hals dunkel
    let innen = smoothstep(.25,-.55,n.y*sign(l.y)); let unten = smoothstep(.60,.44,zh+(fl-.5)*.10); let bauch = smoothstep(-.35,-.85,n.z)*smoothstep(.60,.50,zh); let hinten = select(.35, .85, l.x < 0.); c = mix(c, creme*(1.+str*.35), clamp(max(bauch*.85, unten*max(innen*.9, hinten*smoothstep(.42,.30,zh+(fl-.5)*.16))), 0., 1.)); // Bauch, Innenseiten und Unterschenkel hell
    c = mix(c, creme*.92, smoothstep(.42,.50,l.x/H)*smoothstep(.62,.50,zh)*.55); // Brust
    let gesicht = vec3f(.165,.110,.074)*(1.+str*.5); c = mix(c, gesicht, kopf*.8); c = mix(c, vec3f(.29,.135,.050)*(1.+str*.9), smoothstep(.27,.10,ku+abs(l.y)/kl*.5)*smoothstep(.12,.19,kv)*step(-.2,ku)); // Schopf rötlich
    let au = length(vec2f((ku-.292)*.85, kv-.095)); c = mix(c, creme, smoothstep(.095,.060,au)*step(.14,abs(l.y)/kl)*.62); c *= 1.-.8*smoothstep(.060,.046,au)*step(.14,abs(l.y)/kl); // um die Augen hell
    c = mix(c, vec3f(.74,.62,.50), smoothstep(.715,.80,ku+(kv-.02)*.18)); c = mix(c, vec3f(.105,.058,.048), smoothstep(.905,.955,ku+(kv-.05)*.30)*smoothstep(-.115,-.075,kv)*smoothstep(.235,.200,abs(l.y)/kl)); o.c = c*hell; } // helles Maul, dunkler Nasenspiegel
  else if (ra == 1 || ra == 2) { // Fleckvieh rotbraun, Holstein schwarz: grosse Flecken, weisse Beine und Bauch. Das Fleckvieh hat einen weissen Kopf
    let farbe = select(vec3f(.030,.027,.026), vec3f(.36,.145,.052), ra == 1)*hell; let s = fl+smoothstep(.42,.70,zh)*.20-.11+select((kopf)*.5, -kopf*.6, ra == 1); let blass = kopf*step(abs(l.y)/H, .028+.02*sa)*step(.8, f32(ra))*smoothstep(-.02,.10,ku); let fa = smoothstep(.485,.515,s)*(1.-smoothstep(.36,.30,zh))*(1.-select(blass, 0., ra == 1)); o.c = mix(vec3f(.72,.68,.61), farbe, fa)*(1.+str*.10); let nase = select(vec3f(.05,.045,.045), vec3f(.55,.32,.27), ra == 1); o.c = mix(o.c, nase, smoothstep(.075,.055,dm)); }
  else if (ra < 5) { // Schafe: Wolle, Gesicht und Beine kurzhaarig
    let kurz = max(nackt(ku,kv,dm), smoothstep(.350,.325,zh+(fl-.5)*.03)); let vlies = select(vec3f(.125,.080,.053), vec3f(.66,.580,.430), ra == 3); let glatt = select(vec3f(.040,.030,.026), vec3f(.70,.625,.540), ra == 3); let zo = wolle(l, n); o.c = mix(vlies*mix(vec3f(.60,.54,.44), vec3f(1.), smoothstep(-.05,.42,zo.y))*(.90+.22*fl+str*.35), glatt*(1.+str*.12), kurz)*hell; o.c = mix(o.c, vec3f(.30,.235,.140)*select(.4,1.,ra == 3), smoothstep(.030,.012,abs(zh-.300))*smoothstep(.55,.85,n.x)*step(0.,l.x)*.75); // Knie dunkler
     o.c = mix(o.c, o.c*vec3f(.72,.62,.48), smoothstep(.55,.38,zh)*(1.-kurz)*.35); o.c = mix(o.c, vec3f(.24,.15,.13)*select(.35,1.,ra == 3), smoothstep(.055,.035,dm)); o.ra = .92; }
  else { let weiss = vec3f(.68,.62,.53)*(1.+str*.25); if (ra == 7) { o.c = weiss*1.05; o.c = mix(o.c, vec3f(.55,.36,.31), smoothstep(.90,.96,ku)*smoothstep(.22,.17,dm)); }
    else { let nah = smoothstep(.62,.50,dm); let seite = smoothstep(.30,.55,abs(l.y)/kl/.24); let dunkel = vec3f(.026,.019,.015); let grund = select(vec3f(.250,.120,.052), vec3f(.235,.155,.100), ra == 5); var c = grund*(1.+str*1.1+(fl-.5)*.6);
      c = mix(c, dunkel*(1.+str), smoothstep(.030,.016,abs(l.y)/H+str*.012)*smoothstep(.45,.8,n.z)*(1.-nah)*select(1.,.5,ra == 5)); // Aalstrich
      c = mix(c, dunkel*2., smoothstep(.30,.42,l.x/H)*smoothstep(.35,.9,n.x)*smoothstep(.10,.03,abs(l.y)/H+str*.05)*(1.-nah)*.55); // Brust
      c = mix(c, weiss, smoothstep(-.45,-.85,n.z)*smoothstep(.62,.52,zh)*.8); // Bauch
      if (ra == 6) { let fk = rausch(l.xz*vec2f(11.,8.)+vec2f(sa*71.+l.y*3.,sa*23.)); c = mix(c, weiss, smoothstep(.83,.86,fk+str*.09)*smoothstep(.50,.56,zh)*step(-.50,l.x/H)*(1.-nah)); let b1 = smoothstep(.035,.018,abs(zh-.425+str*.02)); let b2 = smoothstep(.34,.30,zh)*smoothstep(.12,.16,zh)*smoothstep(.0,.5,n.x*sign(l.x+.05)); c = mix(c, dunkel, max(b1,b2)*.88*(1.-nah)); }
      else { c = mix(c, weiss, smoothstep(.46,.34,zh)*(1.-nah)); }
      let hs = smoothstep(.050,.034,abs(kv-.195+.17*ku)*select(1.,.8,ra == 5))*smoothstep(.06,.14,ku)*seite; let ds = smoothstep(.032,.018,abs(kv-.085+.36*(ku-.36)))*smoothstep(.34,.40,ku)*smoothstep(.80,.72,ku)*seite; c = mix(c, weiss, hs*nah); c = mix(c, dunkel, ds*nah*.92); // heller Streif über dem Auge, dunkler darunter
      c = mix(c, weiss, smoothstep(.74,.82,ku+.35*max(kv,0.))*nah*step(-.42,kv)); c = mix(c, vec3f(.085,.080,.080), smoothstep(.925,.965,ku)*smoothstep(-.02,.03,kv)*nah); c = mix(c, weiss, smoothstep(-.20,-.26,kv)*smoothstep(.70,.78,ku)*nah); // Maul, Nasenspiegel, Bart
      o.c = c; } o.c *= hell; o.ra = .8; }
  o.c = mix(o.c, select(vec3f(.045,.038,.033), vec3f(.16,.13,.10), ra == 1 || ra == 3 || ra == 7), huf); o.ra = mix(o.ra, .42, max(huf, smoothstep(.07,.05,dm))); let spalt = smoothstep(.022,.008,abs(kv+.035+.10*max(.92-ku,0.)))*smoothstep(.66,.74,ku); let nu = smoothstep(.055,.030,length(vec3f(ku-.985, abs(l.y)/kl-select(.075,.115,ra < 3), kv-.085))); o.c *= 1.-.75*max(spalt*step(dm,.25), nu); return o;
}
@fragment fn tierF(v: TierV) -> @location(0) vec4f {
  let V = normalize(v.p); let e = length(v.p)*F.par.w; let ra = i32(v.w.y+.5); let st = i32(v.w.x+.5); let f = fell(v.l, normalize(v.ln), st, ra, v.w.z); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; }
  let px = dpdx(v.p); let py = dpdy(v.p); let lx = dpdx(v.l); let ly = dpdy(v.l); // Relief der Wolle: Höhe an drei Nachbarpunkten, stimmt in jeder Haltung
  if ((ra == 3 || ra == 4) && (st == 0 || st == 7) && e < .016) { let ln = normalize(v.ln); let h0 = wollHoehe(v.l,ln); let hx = wollHoehe(v.l+lx,ln)-h0; let hy = wollHoehe(v.l+ly,ln)-h0; let r1 = cross(py,n); let r2 = cross(n,px); let de = dot(px,r1); if (abs(de) > 1e-12) { let ke = maulRaum(v.l, ra); let glatt = select(max(nackt(ke.x,ke.y,ke.z), smoothstep(.350,.325,v.l.z/.74)), 0., st == 7); var dn = (hx*r1+hy*r2)/abs(de)*sign(de); dn *= min(1., 1.1/max(length(dn),1e-4)); n = normalize(n-dn*(1.-glatt)*(1.-smoothstep(.006,.016,e))); } }
  if (st == 0 || st == 3 || st > 6) { let nah = 1.-smoothstep(.004,.016,e); let wolle = ra == 3 || ra == 4; let fr = select(vec2f(42.,16.), vec2f(120.,110.), wolle); let k = vec3f(rausch(v.l.xz*fr+v.l.yy*21.), rausch(v.l.yx*fr+v.l.zz*17.+5.), rausch(v.l.zy*fr+v.l.xx*19.+9.))-.5; n = normalize(n+k*select(.16,.20,wolle)*nah); }
  var q: FV; q.o = v.o; q.p = v.p; q.n = n; q.c = vec4f(f.c, v.ao); q.m = vec3f(f.me, f.ra, 0.); q.l = v.l; var c = schattiere(q, V, v.p.z-max(v.l.z,.05)).rgb; let nv = max(-dot(n,V), 0.); if (st == 0 || st == 3 || st == 7) { c += f.c*F.ambO.rgb*.45*pow(1.-nv,3.)*v.ao; } // Haare fangen am Rand Licht
  return fertig(c+f.c*lampe(v.p,n), v.p); }
fn umgeb(R: vec3f, ra: f32, p: vec3f, bo: vec3f) -> vec3f { // Spiegelbild: gezeichnete Umgebung, gegen unten der Boden
  if (R.z < -.58) { return bo; } if (F.sonnF.w < .5) { return mix(bo, himmel(normalize(vec3f(R.xy,max(R.z,.01)))), smoothstep(-.12,.12,R.z)); }
  let a = abs(R); var f = 4; var q = vec2f(R.x, -R.y)/max(a.z,1e-4); if (a.z <= max(a.x,a.y)) { if (a.x > a.y) { if (R.x > 0.) { f = 0; q = vec2f(-R.y,R.z)/a.x; } else { f = 1; q = vec2f(R.y,R.z)/a.x; } } else if (R.y > 0.) { f = 2; q = vec2f(R.x,R.z)/a.y; } else { f = 3; q = vec2f(-R.x,R.z)/a.y; } }
  let u = textureSampleLevel(umT, laub, clamp(q*vec2f(.5,-.5)+.5, vec2f(.004), vec2f(.996)), f, clamp(ra*7.5, 0., 5.)).rgb; let c = u*u*(.45+.55*u)*1.18; let hell = max(c.r,max(c.g,c.b)); return mix(c*(1.+1.1*smoothstep(.72,1.,hell)), bo, smoothstep(-.36,-.57,R.z));
}
fn glanz(n: vec3f, V: vec3f, ra: f32) -> f32 { let L = F.sonne.xyz; let h = normalize(L-V); let nh = max(dot(n,h),0.); let lh = max(dot(L,h),0.); let a = ra*ra; let a2 = a*a; let d = nh*nh*(a2-1.)+1.00001; return min(a2/(max(.1,lh*lh)*(ra+.5)*4.*d*d), 60.); }
fn spiegelF(f0: vec3f, ra: f32, nv: f32) -> vec3f { let r = ra*vec4f(-1.,-.0275,-.572,.022)+vec4f(1.,.0425,1.04,-.04); let a = min(r.x*r.x, exp2(-9.28*nv))*r.x+r.y; let k = vec2f(-1.04,1.04)*a+r.zw; return f0*k.x+k.y; }
fn laternen(p: vec3f, n: vec3f) -> vec3f { // Strassenlampen: die zwölf nächsten, leuchten nach unten
  if (F.par.x < .02) { return vec3f(0.); } var s = 0.; for (var i = 0; i < 12; i++) { let l = F.lat[i]; if (l.w <= 0.) { continue; } let q = p-l.xyz; let d2 = dot(q,q); if (d2 > 1500.) { continue; } let r = q/sqrt(max(d2,.01)); let ab = max(-r.z,0.); s += l.w*(.12+max(-dot(n,r),0.))*ab*sqrt(ab)/(1.+d2*.026)*smoothstep(1500.,500.,d2); } return vec3f(1.,.86,.64)*s*F.par.x*2.1;
}
fn lampe(p: vec3f, n: vec3f) -> vec3f { return laternen(p, n)+scheinwerfer(p, n); }
fn scheinwerfer(p: vec3f, n: vec3f) -> vec3f { // Abblendlicht des eigenen Fahrzeugs
  if (F.fzg2.w <= .001) { return vec3f(0.); } let f = vec2f(sin(F.fzg.w), cos(F.fzg.w)); let q = p-F.fzg.xyz-vec3f(f*(F.fzg2.x+.25), .70); let d = length(q); let r = q/max(d,.01); let vo = dot(r.xy,f); if (vo < .3 || d > 130.) { return vec3f(0.); }
  let quer = abs(r.x*f.y-r.y*f.x)/vo; let hoch = r.z/vo-F.zen.w; let keg = exp(-quer*quer*5.5)*(1.-smoothstep(-.012,.030,hoch))*smoothstep(-.62,-.20,hoch)+.035*exp(-quer*quer*3.); let nl = max(-dot(n,r),0.);
  return vec3f(1.,.94,.82)*keg*(.22+.95*nl)*F.fzg2.w*4.6/(1.+d*d*.0045)*smoothstep(130.,70.,d);
}
// Leitpfosten: h trägt das Material, beim Rückstrahler auch die Lage zur Mitte in Zehntelmillimetern
struct PV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) @interpolate(flat) k: vec2f, @location(3) hoch: f32 }
@vertex fn pfV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) h: u32, @builtin(instance_index) i: u32) -> PV {
  var a: PV; a.p = p+orte[i].xyz; a.n = n.xyz; a.hoch = n.w; let mat = h & 255u; a.k = vec2f(f32(mat), 1.);
  if (mat == 3u) { let v = (vec2f(f32((h>>8u)&4095u), f32(h>>20u))-2048.)*1e-4; let quer = vec3f(-n.y,n.x,0.); if (dot(n.xyz, a.p-quer*v.x-vec3f(0.,0.,v.y)) > 0.) { a.o = vec4f(0.,0.,0.,1.); return a; }
    let mind = length(a.p)*F.par.w*.8*min(F.fzg2.w*4.,1.); let gx = max(1., mind/.025); let gy = select(gx, max(1., mind/.09), abs(v.y) > .05); a.p += quer*v.x*(gx-1.)+vec3f(0.,0.,v.y*(gy-1.))+n.xyz*.003*(gx-1.); a.k.y = pow(gx, -.35); } // im Scheinwerferlicht auch von weitem mindestens ein, zwei Bildpunkte gross
  a.o = S.vp*vec4f(a.p,1.); return a;
}
fn rueckstrahl(p: vec3f) -> vec3f { // wirft das Licht der eigenen Scheinwerfer zurück, wirkt darum viel weiter als auf anderen Flächen
  if (F.fzg2.w <= .001) { return vec3f(0.); } let f = vec2f(sin(F.fzg.w), cos(F.fzg.w)); let q = p-F.fzg.xyz-vec3f(f*(F.fzg2.x+.25), .70); let d = length(q); let vo = dot(q.xy,f)/max(d,.01); if (vo < .2) { return vec3f(0.); }
  let quer = abs(q.x*f.y-q.y*f.x)/max(d*vo,.01); return vec3f(1.,.97,.90)*exp(-quer*quer*3.5)*F.fzg2.w*1.9/(1.+d*d*.00006);
}
@fragment fn pfF(v: PV) -> @location(0) vec4f {
  let V = normalize(v.p); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } let li = licht(n, schatten(v.p,n))+lampe(v.p,n); let R = reflect(V,n); let sp = himmel(normalize(vec3f(R.xy,max(R.z,.02))));
  if (v.k.x > 7.5) { let q = v.p+F.kam.xyz; if (v.k.x > 11.5) { return fertig(vec3f(.70,.70,.67)*li, v.p); } if (v.k.x > 9.5) { return fertig(select(vec3f(.045,.048,.052), vec3f(.030,.085,.045), v.k.x > 10.5)*li+sp*.05, v.p); } // Zäune: weisser Kunststoff, dunkel oder grün gestrichenes Metall
    let faser = .72+.34*rausch(vec2f((q.x+q.y)*31., q.z*3.1))+.16*rausch(vec2f(q.x*7.+q.y*5., q.z*.9)); return fertig(select(vec3f(.235,.205,.165), vec3f(.215,.125,.062), v.k.x > 8.5)*faser*(.62+.40*v.hoch)*li, v.p); } // Holz: grau verwittert oder braun
  if (v.k.x > 6.5) { let q = v.p+F.kam.xyz; return fertig(vec3f(.36,.355,.335)*(.80+.30*rausch(q.xy*5.+q.zz*4.))*(.92+.16*rausch(q.xy*47.+q.zz*31.))*li, v.p); } // Betonsockel
  if (v.k.x > 5.5) { return fertig(vec3f(.105,.043,.026)*li+sp*(.05+.5*pow(1.-abs(dot(n,V)),4.)), v.p); } // Isolator, braun glasiert
  if (v.k.x > 4.5) { let q = v.p+F.kam.xyz; let zi = .86+.20*rausch(q.xy*1.7+q.zz)+.10*rausch(q.xy*19.+q.zz*23.); return fertig(mix(vec3f(.17,.15,.12), vec3f(.37,.385,.40), smoothstep(-.05,.5,v.hoch))*zi*li+sp*(.16+.30*pow(1.-abs(dot(n,V)),3.)), v.p); } // verzinkter Stahl, unten verschmutzt
  if (v.k.x > 2.5) { return fertig(vec3f(.46,.48,.50)*li+sp*.10+rueckstrahl(v.p)*v.k.y*step(v.k.x,3.5), v.p); } if (v.k.x > 1.5) { return fertig(vec3f(.016)*li+sp*.02, v.p); }
  let p = v.p+F.kam.xyz; return fertig(vec3f(.70,.70,.68)*mix(.58, 1., smoothstep(.0,.34,v.hoch+.10*(rausch(p.xy*40.+p.zz*22.)-.5)))*li+sp*.02, v.p);
}
/* Fahrleitungen (fahrleitung.js): n: Richtung des Drahts und Seite, h: halbe Dicke in 0,01 mm. Mindestens gut einen halben Bildpunkt breit, dafür durchsichtiger */
/* ---------- Touren: Linie am Boden (Art 0), Schachbrett (1), Bänder der Tore (2 Start und Ziel, 4 Zwischenzeit), Pfosten (3); Geisterauto ---------- */
struct ToV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) u: vec2f, @location(2) @interpolate(flat) art: vec2f }
@vertex fn tourV(@location(0) a: vec4f, @location(1) b: vec4f, @builtin(vertex_index) i: u32) -> ToV { let art = floor(b.w+1e-4); let hb = fract(b.w+1e-4)*10.; let e = array<f32,6>(0.,1.,0.,0.,1.,1.)[i]; let q = array<f32,6>(-1.,-1.,1.,1.,-1.,1.)[i]; let l = b.xyz-a.xyz; var p = mix(a.xyz, b.xyz, e); var h = hb; var quer = normalize(vec3f(l.y, -l.x, 0.)+vec3f(1e-6));
  if (art < .5) { h = max(hb, min(length(p)*F.par.w*1.1, .9)); } else if (art > 2.5 && art < 3.5) { quer = normalize(cross(l, p)); h = max(hb, length(p)*F.par.w*.7); } else if (art > 1.5) { quer = vec3f(0.,0.,1.); } p += quer*q*h; if (art < .5) { p.z += length(p)*.0006; }
  var o: ToV; o.p = p; o.u = vec2f(a.w+length(l)*e, q*h); o.art = vec2f(art, h); o.o = S.vp*vec4f(p, 1.); return o; }
@fragment fn tourF(v: ToV) -> @location(0) vec4f { let w = length(v.p); let li = max(licht(vec3f(0.,0.,1.), 1.), vec3f(.16)); var c = vec3f(.02,.16,.62); var al = 1.; let fw = fwidth(v.u.x)+1e-4;
  if (v.art.x < .5) { let k = fract((v.u.x-(1.-abs(v.u.y)/v.art.y)*.45)/4.)*4.; let pf = clamp((.42-abs(k-.5))/fw+.5, 0., 1.)*(1.-smoothstep(60., 160., w)); c = mix(c, vec3f(.75,.85,1.), pf*.85); let r = abs(v.u.y)/v.art.y; c = mix(c, vec3f(.55,.70,1.), smoothstep(.72, .86, r)*.6); al = 1.-smoothstep(300., 800., w); }
  else if (v.art.x < 2.5) { let k = i32(floor(v.u.x/.45))+i32(floor((v.u.y+90.)/.45)); c = select(vec3f(.02), vec3f(.85), (k&1) == 0); c = mix(c, vec3f(.42), smoothstep(.15, .5, fw)); }
  else if (v.art.x < 3.5) { c = vec3f(.62); } else { let k = fract((v.u.x+v.u.y)/1.2); c = select(vec3f(.85,.55,.02), vec3f(.03), k < .5); c = mix(c, vec3f(.44,.29,.02), smoothstep(.2, .8, fw)); }
  if (al < .01) { discard; } return vec4f(fertig(c*li, v.p).rgb*al, al); }
fn geist(v: FV) -> vec4f { let V = normalize(v.p); let n = normalize(v.n+vec3f(1e-5)); let f = pow(1.-abs(dot(n, V)), 1.6); let li = max(licht(select(-n, n, dot(n, V) < 0.), 1.), vec3f(.25)); return vec4f(fertig(mix(vec3f(.05,.24,.55), vec3f(.55,.85,1.), f)*li, v.p).rgb, .34+.5*f); }
@fragment fn geistF(v: FV) -> @location(0) vec4f { return geist(v); }
@fragment fn geistF1(v: FV) -> @location(0) vec4f { let c = geist(v); let k = vec2u(v.o.xy); let m = (f32((k.x&1u)*2u+((k.x^k.y)&1u))+.5)/4.; if (c.a < m) { discard; } return vec4f(c.rgb, 1.); }
// Drähte: h ist der Halbmesser in Hundertstelmillimetern, ab Bit 12 die Farbe (0 Fahrleitung, 1 Zaundraht, 2 weisse Litze). Gitter der Zäune: ab Bit 28 das Muster (1 Maschendraht, 2 Stäbe, 3 Knotengitter), ab Bit 16 die Höhe in halben Zentimetern
struct DV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) q: f32, @location(2) @interpolate(flat) a: f32, @location(3) @interpolate(flat) k: vec2f, @location(4) uv: vec2f }
@vertex fn drahtV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) h: u32, @builtin(instance_index) i: u32) -> DV { var a: DV; a.p = p+orte[i].xyz; a.k = vec2f(f32((h>>12u)&15u), f32(h>>28u)); if (a.k.y > 0.) { a.uv = vec2f(dot(a.p.xy+F.kam.xy, n.xy), f32((h>>16u)&4095u)*.005); a.o = S.vp*vec4f(a.p,1.); return a; } let r = f32(h&4095u)*1e-5; let px = length(a.p)*F.par.w; let b = max(r, px*.62); a.a = min(1., pow(r/b, .62)*1.05); let quer = cross(n.xyz, a.p); a.p += quer/max(length(quer),1e-4)*b*n.w; a.q = n.w; a.o = S.vp*vec4f(a.p,1.); return a; }
fn strich(x: f32, breit: f32, px: f32) -> f32 { let d = abs(fract(x+.5)-.5); let b = breit*.5; let w = max(px, 1e-4)*.7; return mix(clamp((b+w-d)/(2.*w), 0., 1.)*min(1., 2.*b/max(w, 2.*b)+.35), min(1., breit*1.5), smoothstep(.25, .6, px)); } // Anteil eines Strichs je Teilung 1, weit weg der Mittelwert
@fragment fn drahtF(v: DV) -> @location(0) vec4f { let li = licht(vec3f(0.,0.,1.), 1.);
  let e = fwidth(v.uv); if (v.k.y > 0.) { let fern = 1.-smoothstep(170., 300., length(v.p)); var al = 0.; var c = vec3f(.33,.34,.35);
    if (v.k.y < 1.5) { let d = (e.x+e.y)*14.14; al = max(strich((v.uv.x+v.uv.y)*14.14, .052, d), strich((v.uv.x-v.uv.y)*14.14, .052, d)); } // Maschen von 5 cm, Draht 2.6 mm
    else if (v.k.y < 2.5) { al = strich(v.uv.x*8.7, .13, e.x*8.7); c = vec3f(.045,.048,.052); } // alle 11,5 cm ein Stab von 15 mm
    else { al = max(strich(v.uv.x*6.7, .018, e.x*6.7), strich(v.uv.y*7.2, .018, e.y*7.2)); c = vec3f(.26,.26,.25); }
    al *= fern; if (al < .01) { discard; } return vec4f(fertig(c*li, v.p).rgb*al, al); } let rund = 1.-.6*v.q*v.q; let c = fertig(select(select(vec3f(.075,.070,.062), vec3f(.24,.24,.235), v.k.x > .5), vec3f(.80,.80,.76), v.k.x > 1.5)*li*rund, v.p); let al = v.a*(1.-smoothstep(450.,800.,length(v.p))); if (al < .01) { discard; } return vec4f(c.rgb*al, al); }
/* Lampen und Tempotafeln: Aufbau der Formen siehe strassenzeug.js. a: Ort ab Kamera, Blickrichtung; b: Höhe, Grösse der Tafel, Bild vorn, Bild hinten */
struct ZV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) uv: vec2f, @location(3) @interpolate(flat) k: vec3f }
fn ampelAn(licht: u32, bild: f32) -> bool { return (licht == 4u && bild < 1.5) || (licht == 5u && (bild == 1. || bild == 3.)) || (licht == 6u && bild == 2.); } // Bild: 0 Rot, 1 Rot und Gelb, 2 Grün, 3 Gelb
@vertex fn zeugV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) m: vec4u, @location(3) a: vec4f, @location(4) b: vec4f, @location(5) d: vec4f) -> ZV { // d: Drehung aus dem Stand, für umgefahrene Schilder
  var q = p; if (m.w == 0u) { q.z = p.z*b.x; } else if (m.w == 1u) { q.z = b.x+p.z; if (m.x == 0u && b.z > 15.5 && b.w < 17.5) { q.z -= b.y; } } else if (m.w == 3u) { q = vec3f(p.x, p.y*b.y, b.x+p.z); } else if (m.w == 4u) { q = vec3f(p.x, p.y-b.y, b.x+p.z); } else if (m.w == 2u) { var g = vec2f(b.y)*.5; if (b.z > 15.5) { g.x *= floor(b.z/256.)/32.; } else if (b.z > 12.5) { g.x *= 1.4; } else if (b.z > 10.5) { g.y *= 1.4; } q = vec3f(p.x, p.y*g.x+select(0., g.x*.86, b.w == 17.), b.x-g.y-.02+p.z*g.y); }
  if (m.x == 10u) { q += vec3f(n.x, 0., n.z*1.25)*.04*(clamp(length(a.xyz)*F.par.w*1.3/.05, 1., 3.)-1.); } else if (m.x == 11u || m.x == 12u) { if (b.z == f32(m.x)-10.) { q += vec3f(.02, vec2f(m.yz)/127.5-1.)*.105*(clamp(length(a.xyz)*F.par.w*1.15/.105, 1., 3.5)-1.); } } // Schrankenbaum und rotes Licht bleiben auch von weitem sichtbar
  if (m.x > 3u && m.x < 7u && ampelAn(m.x, b.z)) { let r = select(.105, .15, m.w == 4u); let g = clamp(length(a.xyz)*F.par.w*1.15/r, 1., 3.)-1.; q += vec3f(g*.1, (vec2f(m.yz)/127.5-1.)*r*g); } // das leuchtende Licht bleibt auch von weitem gut zwei Bildpunkte gross
  let s = sin(a.w); let c = cos(a.w); var o: ZV; let q1 = vec3f(q.x*s-q.y*c, q.x*c+q.y*s, q.z); o.p = a.xyz+q1+2.*cross(d.xyz, cross(d.xyz,q1)+d.w*q1); o.o = S.vp*vec4f(o.p,1.); let n1 = vec3f(n.x*s-n.y*c, n.x*c+n.y*s, n.z); o.n = n1+2.*cross(d.xyz, cross(d.xyz,n1)+d.w*n1); o.uv = vec2f(m.yz)/255.; o.k = vec3f(f32(m.x), b.zw); return o;
}
fn wwOrt(u0: vec2f, platz: u32, code: u32) -> vec2f { // Ort im Bild einer Ebene mit 2 mal 4 Plätzen
  let u = clamp(u0, vec2f(.008), vec2f(.992)); var q = u; switch (code) { case 0u, 3u: { q.x = u.x*.5; } case 4u, 5u: { q.x = .5+u.x*.5; } case 1u: { q.y = u.y*.5; } case 6u: { q.y = .5+u.y*.5; } default: {} } return (vec2f(f32(platz%2u), f32((platz/2u)%4u))+q)*vec2f(.5,.25); }
@fragment fn zeugF(v: ZV) -> @location(0) vec4f {
  let V = normalize(v.p); let n0 = normalize(v.n); let hinten = dot(n0,V) > 0.; let n = select(n0, -n0, hinten); let li = licht(n, schatten(v.p,n))+lampe(v.p,n); let R = reflect(V,n); let sp = himmel(normalize(vec3f(R.xy,max(R.z,.02))));
  let dx = dpdx(v.uv); let dy = dpdy(v.uv);
  if (v.k.x > 14.5) { return fertig(vec3f(.82,.50,.018)*li+sp*.03+vec3f(.82,.50,.018)*rueckstrahl(v.p)*.4, v.p); } // gelber Ring am Inselpfosten
  if (v.k.x > 13.5) { return fertig(vec3f(.52,.012,.014)*li+sp*.02+vec3f(.5,.01,.012)*rueckstrahl(v.p)*.4, v.p); } if (v.k.x > 12.5) { return fertig(vec3f(.78)*li+sp*.02+rueckstrahl(v.p)*.42, v.p); }
  if (v.k.x > 10.5) { let u = v.uv*2.-1.; let rot = vec3f(1.,.03,.018); let glas = rot*.05*li+sp*.05; if (abs(v.k.y-(round(v.k.x)-10.)) > .1) { return fertig(glas, v.p); } return fertig(glas+rot*(1.25-.5*dot(u,u))*mix(3.2, 2.1, F.par.x), v.p); } // Wechselblinklicht
  if (v.k.x > 9.5) { let q = v.uv.x*v.k.z/1.1; let w = max((abs(dx.x)+abs(dy.x))*v.k.z/1.1, .001); let streif = clamp((abs(fract(q)-.5)-.25)/w+.5, 0., 1.); let f = mix(vec3f(.78), vec3f(.55,.012,.014), select(streif, .5, w > .7)); return fertig(f*li+sp*.03+f*rueckstrahl(v.p)*.35, v.p); } // Schrankenbaum
  if (v.k.x > 8.5) { return fertig(vec3f(.022,.023,.025)*li+sp*.035, v.p); } if (v.k.x > 7.5) { return fertig(vec3f(.70,.43,.02)*li+sp*.03, v.p); } if (v.k.x > 6.5) { return fertig(vec3f(.70)*li+sp*.02, v.p); }
  if (v.k.x > 3.5) { let u = v.uv*2.-1.; let nr = u32(v.k.x+.5); let farbe = select(select(vec3f(.015,1.,.23), vec3f(1.,.42,.015), nr == 5u), vec3f(1.,.035,.02), nr == 4u); let glas = farbe*.045*li+sp*.05; if (!ampelAn(nr, v.k.y)) { return fertig(glas, v.p); }
    let q = fract(u*6.)-.5; let punkte = mix(smoothstep(.52,.18,length(q))*1.9, 1., smoothstep(.02,.09,max(length(dx),length(dy)))); return fertig(glas+farbe*(1.15-.5*dot(u,u))*punkte*mix(2.6, 1.7, F.par.x), v.p); } // Leuchtdioden, von nahem einzeln zu sehen
  if (v.k.x > 2.5 && v.k.y > 15.5) { // Tafeln mit eigenem Bild, siehe wegweiser.js
    let platz = u32(v.k.y)%256u-16u; let code = u32(v.k.z+.5)-16u; if (hinten && code > 1u) { let t = textureSampleGrad(blattT, glatt, wwOrt(vec2f(v.uv.x, v.uv.y), platz, code), TAFEL+5u+platz/8u, dx*.5, dy*.25); if (t.a < .5) { discard; } return fertig(vec3f(.33,.34,.35)*li+sp*.08, v.p); }
    let f = array<vec2f,5>(vec2f(.25,.25), vec2f(.5,.125), vec2f(.5,.25), vec2f(.25), vec2f(.25))[code]; var c = code; if (hinten) { c += 5u; } let t = textureSampleGrad(blattT, glatt, wwOrt(vec2f(select(v.uv.x, 1.-v.uv.x, hinten), v.uv.y), platz, c), TAFEL+5u+platz/8u, dx*f, dy*f); if (t.a < .5) { discard; } return fertig(t.rgb*.86*li+sp*.02+t.rgb*rueckstrahl(v.p)*.5, v.p); }
  if (v.k.x > 2.5) { let bild = select(v.k.y, v.k.z, hinten && v.k.z < 14.5); var u = v.uv; let ecke = vec2f(md(bild,4.), floor(bild/4.)); let t = textureSampleGrad(blattT, glatt, (ecke+clamp(vec2f(select(u.x,1.-u.x,hinten),u.y),vec2f(.006),vec2f(.994)))*.25, TAFEL, dx*.25, dy*.25); if (t.a < .5) { discard; } if (hinten && v.k.z > 14.5) { return fertig(vec3f(.33,.34,.35)*li+sp*.08, v.p); } return fertig(t.rgb*.86*li+sp*.02+t.rgb*rueckstrahl(v.p)*.5, v.p); }
  if (v.k.x > 1.5) { return fertig(vec3f(.62,.63,.60)*li+vec3f(1.,.90,.72)*2.6*F.par.x*step(v.k.y, .5), v.p); } // k.y 1: umgefahren, dunkel
  if (v.k.x > .5) { return fertig(vec3f(.075,.080,.085)*li+sp*.06, v.p); } return fertig(vec3f(.27,.28,.285)*li+sp*.12, v.p);
}
@fragment fn zebraF(v: HV) -> @location(0) vec4f { // gelbe Balken und weisse Haltelinien, von den Rädern etwas abgefahren
  let w = v.p.xy+F.kam.xy; let e = length(v.p)*F.par.w; let ab = smoothstep(.62,.86,rausch(w*3.1)*.6+rausch(w*17.)*.4)*.55+.10*rausch(w*41.)*(1.-smoothstep(.01,.05,e)); let belag = v.dach > .15 && v.dach < .45; /* Bodenwelle */ let n = select(vec3f(0.,0.,1.), normalize(v.n), belag); return fertig(mix(select(mix(select(vec3f(.76,.47,.035), vec3f(.66), v.dach > .5), asphalt(w, e), ab), asphalt(w, e)*vec3f(.80,.74,.70), belag)*(1.-.35*F.wet[5].y), schneeFarbe(w, e), schneeStrasse(w, v.p.z+F.kam.z, 2.)*(1.-.45*spurKarte(v.p.xy, e).r))*(licht(n, schatten(v.p,n))*unterFahrzeug(v.p)*.84+lampe(v.p,n)*.84), v.p);
}
/* Bahngleise: h untere 24 Bit Weglänge in mm, darüber 1 Schiene, 2 Übergang, 4 Meterspur, 8 Nebengleis, 16 Tram. n.w: Abstand zur Gleismitte */
struct GlV { @builtin(position) o: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) sq: vec2f, @location(3) @interpolate(flat) art: u32 }
@vertex fn gleisV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) h: u32, @builtin(instance_index) i: u32) -> GlV { var a: GlV; a.p = p+orte[i].xyz; a.o = S.vp*vec4f(a.p,1.); a.n = n.xyz; a.sq = vec2f(f32(h&0xffffffu)*.001, n.w*3.); a.art = h>>24u; return a; }
@fragment fn gleisF(v: GlV) -> @location(0) vec4f {
  let V = normalize(v.p); let n = normalize(v.n); let w = v.p.xy+F.kam.xy; let dq = fwidth(v.sq.y); let ds = fwidth(v.sq.x); let e = max(dq,ds)*.6; let q = v.sq.y; let s = v.sq.x; let sh = schatten(v.p,n); let li = licht(n, sh)*unterFahrzeug(v.p)+lampe(v.p,n); let neben = (v.art & 8u) != 0u;
  let R = reflect(V, n); let blank = himmel(normalize(vec3f(R.xy,max(R.z,.02)))); let kopf = (vec3f(.34,.345,.35)*li*.6+blank*select(.34,.12,neben)*(.45+.55*sh)); let flanke = vec3f(.115,.070,.048)*li;
  if ((v.art & 1u) != 0u) { return fertig(mix(flanke, kopf, smoothstep(.5,.8,n.z)), v.p); }
  let sp = select(.7525, .535, (v.art & 4u) != 0u); let ab = abs(abs(q)-sp); let schiene = 1.-smoothstep(.036-dq*.5, .036+dq*.5+.002, ab); let decke = clamp(.08/max(dq,.08),.25,1.);
  if ((v.art & 16u) != 0u) { let rille = 1.-smoothstep(.02,.03+dq,abs(abs(q)-sp+.055)); if (ab > .095+dq*.5) { discard; } return fertig(mix(mix(vec3f(.14)*li, vec3f(.02)*li, rille), kopf, schiene), v.p); }
  if ((v.art & 2u) != 0u) { if (abs(q) > 1.75) { discard; } let platte = .12+.03*rausch(w*3.)-.05*(1.-smoothstep(.01,.02+ds,abs(fract(s/1.2)-.5)*1.2)); let rille = 1.-smoothstep(.02,.03+dq,abs(abs(q)-sp+.06)); return fertig(mix(vec3f(platte)*(1.-.8*rille)*li, kopf, schiene), v.p); } // Bahnübergang: Gummiplatten
  var c = schotter(w, e)*(1.-.22*(1.-smoothstep(.2,.9,abs(q)))); let wg = schneeMenge(w, v.p.z+F.kam.z)*smoothstep(.4,.8,n.z)*mix(.45,.95,smoothstep(.75,1.15,abs(q))); let hb = select(1.30, 1.0, (v.art & 4u) != 0u); let u = abs(fract(s/.6)-.5)*.6; let fern = smoothstep(.12,.40,ds); let schw = mix((1.-smoothstep(.125-ds*.5,.13+ds*.5,u)), .43, fern)*(1.-smoothstep(hb-dq*.5,hb+.01+dq*.5,abs(q)));
  let holz = neben || (v.art & 4u) != 0u; let nr = floor(s/.6); let sc = select(vec3f(.345,.335,.315), vec3f(.125,.098,.078), holz)*(.80+.36*hz(vec2f(nr,3.)))*(.86+.28*rausch(w*vec2f(11.,11.))); c = mix(c, sc, schw*.94); c *= 1.-.45*(1.-smoothstep(.0,.14,ab))*(1.-fern); c = mix(c, schneeFarbe(w, e), wg*(1.-.8*(1.-smoothstep(.05,.18,ab)))); // Rost und Schatten am Schienenfuss
  return fertig(mix(c*li, kopf, schiene*decke), v.p);
}
/* Trottoirs (trottoir.js), Ecken wie bei den Gleisen: art 0 Belag, 1 Randstein, 2 hintere Kante; sq: Meter längs, Abstand vom Randstein (n.w mal 8, gleisV rechnet mal 3) */
fn pflaster(w: vec2f, e: f32) -> vec4f { // kleine graue Steine, unregelmässig gesetzt: Farbe und Fuge (1 in der Fuge)
  let q = w/.105; let i = floor(q); let f = q-i; var a = 9.; var b = 9.; var nr = vec2f(0.); for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let g = vec2f(f32(x),f32(y)); let z = i+g; let d = g+.5+(vec2f(hz(z), hz(z+vec2f(37.,11.)))-.5)*.52-f; let r = max(abs(d.x),abs(d.y))*.55+length(d)*.45; if (r < a) { b = a; a = r; nr = z; } else if (r < b) { b = r; } } }
  let fern = smoothstep(.03,.11,e); let fuge = (1.-smoothstep(.03,.13+e*6.,b-a))*(1.-fern)+.16*fern; let ton = mix(.74+.52*hz(nr+vec2f(5.,71.)), 1., fern); return vec4f(mix(vec3f(.33,.325,.31)*ton*(.9+.2*rausch(w*60.)*(1.-fern)+.1*fern), vec3f(.115,.108,.095), fuge), fuge); }
@fragment fn gehwegF(v: GlV) -> @location(0) vec4f {
  let n = normalize(v.n); let w = v.p.xy+F.kam.xy; let q = v.sq.y*8./3.; let m = v.sq.x; let dx = dpdx(v.p.xy); let dy = dpdy(v.p.xy); let e = max(length(dx),length(dy)); let sp = spurKarte(v.p.xy, min(length(dx),length(dy))); let nah = 1.-smoothstep(.008,.03,e); var nn = n; var fest = 1.; var c = vec3f(.30,.29,.27)*(.8+.4*rausch(w*5.+v.p.zz*3.));
  if (v.art == 1u) { let nr = floor(m); let fu = 1.-smoothstep(.004, .009+e*.6, abs(fract(m)-.5)*-1.+.5); let kern = hz(floor(vec2f(m*150., (q+v.p.z+F.kam.z)*150.))); c = vec3f(.395,.39,.375)*(.86+.22*hz(vec2f(nr,7.)))*(.88+.24*rausch(vec2f(m*9.,q*30.)))*mix(1., .72+.56*kern, nah); c = mix(c, vec3f(.07,.068,.062), fu*.75*(1.-smoothstep(.03,.12,e))); c *= mix(.62, 1., smoothstep(-.02,.5,n.z)); } // Granit, jeder Stein einen Meter lang, vorn vom Strassenschmutz dunkler
  else if (v.art == 0u) { let f2 = foto(v.p.xy, vec2f(2.4,0.), vec2f(0.,2.4)); let hell = clamp(dot(f2, vec3f(.3,.59,.11)), .10, .30); c = asphalt(w+vec2f(311.,97.), e)*1.16*mix(1., hell/.19, .38)*mix(vec3f(1.), vec3f(1.03,1.,.95), .8);
    let feld = floor(m/7.3); let flick = step(.80, hz(vec2f(feld,11.))); let in0 = fract(m/7.3)*7.3; let kante = min(min(in0-.9, 5.6-in0), min(q-.35, 9.)); c *= 1.-.17*flick*smoothstep(0.,.02+e,kante); c = mix(c, vec3f(.055), flick*(1.-smoothstep(.006,.014+e*.5,abs(kante)))*(1.-smoothstep(.015,.06,e))*.7); // geflickter Belag mit vergossener Naht
    c = mix(c, vec3f(.06,.06,.058), (1.-smoothstep(.006,.013+e*.5,q-.14))*.7*(1.-smoothstep(.02,.08,e))); // Fuge am Stein
    let sz = floor(m/19.); let da = step(.55, hz(vec2f(sz,29.))); let mi = vec2f((sz+.3+.4*hz(vec2f(sz,31.)))*19., .62+.25*hz(vec2f(sz,37.))); let r = length(vec2f(m,q)-mi); if (da > .5 && r < .36) { let ri = smoothstep(.0,.02,abs(r-.295)-.008); let rost = max(step(.5,fract((m-mi.x)*17.)), step(.5,fract((q-mi.y)*17.))); let ei = vec3f(.105,.098,.092)*(.75+.35*rost*nah)*(.9+.2*rausch(w*31.)); c = mix(c, mix(vec3f(.03), select(vec3f(.24,.235,.225), ei, r < .295), ri), 1.-smoothstep(.34-e*.5,.34+e*.5,r)); } // Schachtdeckel
    c *= 1.-.10*smoothstep(.55,.8,rausch(w*.8))-.12*(1.-smoothstep(0.,.35,abs(q-.2))); }
  else if (v.art == 3u) { let f2 = foto(v.p.xy, vec2f(.5,0.), vec2f(0.,.5)); let gr = smoothstep(.006,.03,f2.g-max(f2.r,f2.b)*.97); let st = pflaster(w, e); c = mix(st.rgb*(.86+.28*rausch(w*1.7)), f2*(.55+.9*rausch(w*9.))*(.75+.5*rausch(w*37.)), gr); fest = mix(1.-.5*st.a, .2, gr); } // Verkehrsinsel: graues Pflaster, wo das Luftbild grün ist Bewuchs
  c *= 1.-sp.a*(.62+.30*rausch(w*7.)); let wz = v.p.z+F.kam.z; if (n.z > .4) { let ws = max(schneeStrasse(w, wz, 1.), schneeMenge(w, wz)*.55*smoothstep(.35,.75,rausch(w*.7))+schneeMenge(w, wz)*.25)*(1.-min(sp.r*.45+sp.g*.8,.9)); c = mix(c, schneeFarbe(w, e)*vec3f(.93,.94,.95), clamp(ws,0.,1.)); fest = 1.-ws; } else { fest = .35; }
  let sh = schatten(v.p, n); let l = licht(nn, sh)*unterFahrzeug(v.p)+lampe(v.p, nn); return fertig(naesse(c*l*.84, v.p, w, sh, fest*step(.5,n.z)), v.p);
}
struct Stoff { c: vec3f, n: vec3f, ra: f32 }
fn stoffe(v: FV, n0: vec3f, art: i32, e: f32) -> Stoff { // feine Struktur je Werkstoff
  var o: Stoff; o.c = v.c.rgb; o.n = n0; o.ra = v.m.y; let nah = 1.-smoothstep(.0015,.006,e); let l = v.l;
  if (art == 4) { let k = vec3f(rausch(l.xz*17.+l.yy*9.), rausch(l.yx*15.+l.zz*11.+5.), rausch(l.zy*16.+l.xx*7.+9.))-.5; o.n = normalize(o.n+k*.42*(1.-smoothstep(.006,.02,e))); let w = rausch(l.xz*900.)*rausch(l.yz*900.+3.); o.c *= 1.+(w-.25)*.5*nah; o.c *= .93+.14*rausch(l.xy*6.+l.zz*5.); }
  if (art == 14) { let q = l-vec3f(1.005,0.,.792); let ho = q.x*.36967+q.z*.92916; let w = atan2(ho, q.y); let R1 = length(vec2f(q.y,ho))-.183; let t = atan2(q.x*-.92916+q.z*.36967, R1); let k = vec2f(w*.183, t*.0165)/.0042; let z = vec2f(k.x+.5*(floor(k.y)-2.*floor(floor(k.y)*.5)), k.y); let lo = 1.-smoothstep(.16,.24+e*60.,length(fract(z)-.5)); let na = 1.-smoothstep(.0006,.0022,e); o.c *= 1.-.85*lo*na-.06*(1.-na); o.ra = min(1., o.ra+.25*lo*na); let kk = vec3f(rausch(l.xz*230.), rausch(l.yx*210.+5.), rausch(l.zy*220.+9.))-.5; o.n = normalize(o.n+kk*.10*nah); } // gelochtes Leder am Lenkrad (modelle/lenkrad.mjs)
  if (art == 15) { let b = rausch(vec2f(l.y*60., (l.x+l.z)*1500.))-.5; o.n = normalize(o.n+vec3f(b,0.,b)*.05*nah); o.c *= 1.+b*.16*nah; } // gebürstetes Metall
  if (art == 16) { let q = (l.x+l.y+l.z*.35)/.0085; let st = smoothstep(.12,.20,abs(fract(q)-.5)); let na = 1.-smoothstep(.0008,.0026,e); o.c *= mix(.45, .10+.90*st, na); } // Naht auf dem Leder (modelle/innenraum.mjs)
  if (art == 3) { let r = length(l.xz); let w = atan2(l.z,l.x); let ri = md(w*26.+abs(l.y)*r*70., 1.); let pr = smoothstep(.06,.16,ri)*(1.-smoothstep(.84,.94,ri)); o.c *= mix(1., .55+.45*pr, nah*.55*(1.-smoothstep(.55,.8,abs(l.y)*8.)*.6)); o.c = mix(o.c, vec3f(.075,.066,.052), .16+.22*rausch(vec2f(w*7.,l.y*30.))); }
  if (art == 8) { o.c *= .95+.10*rausch(l.xz*220.+l.yy*90.); }
  if (art == 1) { let g = (hz(floor(l.xz*900.)+floor(l.yy*900.))-.5)*nah; o.n = normalize(o.n+vec3f(g,-g,g)*.022); }
  return o;
}
fn schattiere(v: FV, V: vec3f, zb: f32) -> vec4f { // zb: Höhe des Bodens unter dem Fahrzeug
  let e = length(v.p)*F.par.w; var art = i32(round(v.m.z)); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } let st = stoffe(v, n, art, e); let ao = clamp(v.c.a, 0., 1.); let sh = schatten(v.p, n); let td = tuD; let me = v.m.x; let ra = clamp(st.ra, .05, 1.); let nv = max(-dot(st.n,V), .001); let R = reflect(V, st.n); let So = F.sonnF.rgb;
  let zuB = max(v.p.z-zb, .02); let bp = v.p+R*vec3f(1.,1.,0.)*(zuB/max(-R.z,.12)); let bsh = select(1., schatten(vec3f(bp.xy,zb+.02), vec3f(0.,0.,1.)), R.z < -.02)*select(1., .25, art == 4); /* Stoff spiegelt nicht: sonst zeichnet der Schattenrand des Autos Flecken in den Dachhimmel */ let bl = licht(vec3f(0.,0.,1.), bsh); var boden = foto(bp.xy, vec2f(.6,0.), vec2f(0.,.6)); let wk = wegKarte(bp.xy, .3); if ((wk.r > .5 && wk.b > .66) || td > 1.) { boden = vec3f(.15); } let bo = boden*bl*.84;
  var amb = mix(mix(F.ambU.rgb, boden*(F.ambO.rgb*.45+So*.55*max(F.sonne.z,0.)*bsh), .65), F.ambO.rgb, st.n.z*.5+.5)*ao; if (td > 0.) { let t = exp(-td*.16); amb = amb*t+tunnelLicht(st.n)*(1.-t)*ao; } let nl = max(dot(st.n,F.sonne.xyz),0.); var dif = nl; if (art == 8) { dif = (nl*1.0+.12); amb *= vec3f(1.06,.99,.95); } if (art == 4) { dif = nl*.9+.06*pow(1.-nv,3.); amb *= 1.+.35*pow(1.-nv,3.); }
  let f0 = mix(vec3f(.04), st.c, me); let fr = spiegelF(f0, ra, nv); let so = clamp(pow(max(nv+ao,1e-4), exp2(-16.*ra-1.))-1.+ao, 0., 1.); // ao liegt an Kanten auch knapp unter null
  var c = st.c*(1.-me)*(amb+So*dif*sh)+fr*umgeb(R, ra, v.p, bo)*so+So*nl*sh*glanz(st.n, V, max(ra,.09))*f0;
  if (art == 1) { let N = normalize(v.n)*select(1.,-1.,dot(v.n,V) > 0.); let nk = max(-dot(N,V),0.); var fk = .04+.96*pow(1.-nk,5.); if (v.sd > 0u) { fk *= 1.-.85*smoothstep(.30,.55,v.m.y); } else { fk *= 1.-smoothstep(.45,.55,v.m.y); } /* matter Lack hat keinen Klarlack */ let Rk = reflect(V,N); c = c*(1.-fk)+umgeb(Rk, .02, v.p, bo)*fk*clamp(so*1.3,0.,1.)+So*max(dot(N,F.sonne.xyz),0.)*sh*glanz(N, V, .075)*select(.04, 0., v.sd == 0u && v.m.y > .5); } // Klarlack
  let nacht = F.par.x; if (art == 5) { c += vec3f(1.,.96,.88)*(.55+3.2*max(nacht,F.fzg2.w)); } if (art == 6) { c += st.c*(.25+1.3*max(nacht,F.fzg2.w)+3.6*F.bk.w)*vec3f(1.15,.9,.9); } if (v.m.z > 6.5 && v.m.z < 7.5) { c += st.c*.18*(1.+nacht); }
  if (art == 13) { c += st.c*(.30+1.5*nacht); } // Lichtlinie im Innenraum
  return vec4f(c+st.c*lampe(v.p,n)*0., 1.);
}
@fragment fn fzgF(v: FV) -> @location(0) vec4f { var w = v; w.sd = v.sd&255u; if (v.sd > 255u && F.kab[1].w > .5) { let r = imKabine(v.l); if (r < 0. && (r > -.17 || abs(v.m.z-1.) < .1 || abs(v.m.z-6.) < .1)) { w.c = vec4f(.024,.024,.023, .85); w.m = vec3f(0.,.85,4.); w.n = normalize(normalize(v.n)*.25-normalize(v.p)); } } return fzgC(w); }
// Kabine des eigenen Autos (F.kab: Frontscheibe oben und unten als x, z; halbe Breite am Fenster unten und oben, Unterkante der Fenster, an). Gibt den Abstand zum Fensterrahmen, negativ ist innen. Aus Sicht des Fahrers sind Lack und alles nahe am Rahmen verkleidet: Dachpfosten fremder Modelle haben innen Lack, Leisten und lose Kanten
fn imKabine(l: vec3f) -> f32 { let A = F.kab[0]; let B = F.kab[1]; let r = normalize(A.xy-A.zw); if (dot(l.xz-A.zw, vec2f(r.y,-r.x)) > .05 || l.z < B.z+.01) { return 1.; } return abs(l.y)-mix(B.x, B.y, clamp((l.z-B.z)/max(A.y-B.z,.1), 0., 1.)); }
@fragment fn fzgR(v: FV) -> @location(0) vec4f { if (length(v.p) < .58) { discard; } return fzgC(v); } // eigener Körper auf dem Zweirad aus eigener Sicht (rumpfWeg)
fn fzgC(v0: FV) -> vec4f { let vn = normalize(v0.n); var gn = normalize(cross(dpdx(v0.p), dpdy(v0.p))+vec3f(1e-20)); gn *= select(-1., 1., dot(gn,vn) > 0.); var v = kaputt(v0); let V = normalize(v.p); let hinten = dot(gn,V) > 0.; if (!hinten) { let eb = dot(gn,vn); let nk = normalize(mix(gn, normalize(v.n), smoothstep(.40,.80,eb))); v.n = normalize(nk-V*max(0., (.45+dot(nk,V))*(1.-smoothstep(.95,.995,eb)))); } // gn: wirkliche Fläche, hinten: man sieht ihre Rückseite. An scharfen Kanten weicht die geglättete Normale stark davon ab, das gab schwarze und weisse Zacken (Türfugen). Dort spiegelt auch nicht der ganze Himmel wie sonst bei flachem Blick
  if (abs(v.m.z-17.) < .2) { let k = select(select(1, 2, v.l.y < -abs(F.rueckE.w)), 0, v.l.y > abs(F.rueckE.w)); v.m.z = 0.; if (F.rueckE[k] > .5 && dot(normalize(v.n),V) < 0.) { let q = vec4f(v.p,1.); let w = dot(F.rueck[k*3+2],q); let u = vec2f(dot(F.rueck[k*3],q), dot(F.rueck[k*3+1],q))/w*vec2f(.5,-.5)+.5; let d = .25/vec2f(textureDimensions(rueckT)); return vec4f((textureSampleLevel(rueckT,glatt,u+d,k,0.).rgb+textureSampleLevel(rueckT,glatt,u-d,k,0.).rgb+textureSampleLevel(rueckT,glatt,u+vec2f(d.x,-d.y),k,0.).rgb+textureSampleLevel(rueckT,glatt,u+vec2f(-d.x,d.y),k,0.).rgb)*vec3f(.225,.232,.235), 1.); } } // Rückspiegel: fertiges Bild der Kamera dahinter
  if ((abs(v.m.z-1.) < .1 || abs(v.m.z-6.) < .1) && hinten && dot(vn,V) > .06) { v.c = vec4f(.016,.017,.019, v.c.a*.8+.1); v.m = vec3f(0.,.85,4.); } return fertig(schattiere(v, V, F.fzg.z).rgb, v.p); } // Lack von innen gesehen ist verkleidet: sonst leuchtet die Wagenfarbe im Innenraum
// Geparkte Autos: o Ort zur Kamera, fa Lack (Wurzel), vo vorn, ob oben. Art 9 heisst: hier kommt der Lack hin
@vertex fn parkV(@location(0) p: vec3f, @location(1) n: vec4f, @location(2) c: vec4f, @location(3) m: vec4f, @location(4) o: vec3f, @location(5) fa: vec4f, @location(6) vo: vec4f, @location(7) ob: vec4f) -> FV {
  let M = mat3x3f(vo.xyz, cross(ob.xyz,vo.xyz), ob.xyz); var a: FV; var P = p; var N = n.xyz; let bits = u32(round(fa.a*255.)); let nr = ((bits>>3u)&1u)|((bits>>4u)&14u); a.sd = 0u;
  if (m.w > 0.) { // Rad: um seine Achse drehen, vorn dazu einschlagen. n.w und m.w tragen die Nabe (parkRaeder), vo.w den Drehwinkel, ob.w den Einschlag
    let h = vec3f(n.w*4., sign(p.y)*.78, .2+.3*m.w); let w = vo.w*3.14159265; let c1 = cos(w); let s1 = sin(w); var q = p-h; q = vec3f(q.x*c1+q.z*s1, q.y, q.z*c1-q.x*s1); N = vec3f(N.x*c1+N.z*s1, N.y, N.z*c1-N.x*s1);
    if (h.x > 0.) { let c2 = cos(ob.w); let s2 = sin(ob.w); q = vec3f(q.x*c2-q.y*s2, q.x*s2+q.y*c2, q.z); N = vec3f(N.x*c2-N.y*s2, N.x*s2+N.y*c2, N.z); } P = h+q; }
  else if (nr > 0u) { let be = beule(P, N, nr); P = be.p; N = be.n; a.sd = nr; }
  a.p = o+M*P; a.o = S.vp*vec4f(a.p,1.); a.n = M*N; var art = round(m.z*255.); var f = c.rgb*c.rgb; if (abs(art-9.) < .1) { f *= fa.rgb*fa.rgb; art = 1.; } var an = f32(bits&23u); if (an > 15.5) { an -= 16.; if (abs(art-7.) < .1) { art = 10.; } } if (an > .5 && art < .5) { if (abs(m.x-.35) < .01 && abs(m.y-.12) < .01) { if (an < 14.5) { art = 11.; } } else if (f.r > .2 && f.g < .02 && m.x < .02 && abs(m.y-.16) < .02 && an > 14.5) { art = 12.2; } else if (f.r > .2 && f.g < .02 && an < 13.5) { if (dot(normalize(o),vo.xyz) > -.4) { art = 12.+min(an-1.,6.)*.1; } else { f *= .12; } } } a.c = vec4f(f, c.a); a.m = vec3f(m.xy, art); a.l = select(P, p, nr > 0u && m.w <= 0.);
  if (an < .5 && N.z > .3) { let we = o+F.kam.xyz; let liegt = max(smoothstep(-130., 170., we.z-F.wet[1].z), F.wet[1].w)*smoothstep(.45,.85,N.z)*smoothstep(.55,.95,P.z); if (liegt > .02) { a.c = vec4f(mix(f, vec3f(.80,.85,.92), liegt), c.a); a.m = vec3f(m.x*(1.-liegt), mix(m.y, .95, liegt), select(art, 0., liegt > .4)); } } return a; // Abgestellte Autos sind eingeschneit. Rücklichter leuchten nur, wenn man von hinten oder der Seite auf das Auto schaut, von vorn sind sie dunkel: Sie schienen sonst durch den Grill. Entschieden wird je Auto, nicht je Ecke, sonst liefe art über die Nummern dazwischen
}
@fragment fn parkF(v0: FV) -> @location(0) vec4f { let v = kaputt(v0); let V = normalize(v.p); var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } var c = schattiere(v, V, v.p.z-v.l.z).rgb+v.c.rgb*lampe(v.p,n); if (v.m.z > 14.5) { c += v.c.rgb*(2.2+2.*lichtTag()); } else if (v.m.z > 13.5) { let hell = fract(sin(dot(floor(vec2f(v.l.x*.58, v.l.z*.8)),vec2f(12.99,78.2)))*43758.5); c += vec3f(1.,.86,.62)*F.par.x*(.20+.22*hell)*(1.-.55*smoothstep(.5,.0,fract(v.l.z*.8))); } else if (v.m.z > 11.5) { let br = (v.m.z-12.)/.6; c += vec3f(1.,.05,.03)*(.10+.9*lichtTag()+2.4*br); } else if (v.m.z > 10.5) { c += vec3f(1.,.96,.88)*(.5+3.2*lichtTag()); } else if (v.m.z > 9.5 && fract(F.kam.w*1.45) < .5) { c += vec3f(1.,.42,.04)*2.6; } return fertig(c, v.p); }
/* Regen auf der Scheibe (wischer.js, F.wis). frei: Sekunden, seit ein Wischer hier war, und welcher Durchgang */
fn scheibeFrei(q: vec2f) -> vec2f { var o = vec2f(99., 0.); let t = F.wis[5]; for (var k = 0; k < 2; k++) { let A = F.wis[2+k]; let w = select(F.wis[4].xy, F.wis[4].zw, k == 1); if (A.w <= 0.) { continue; } let d = q-A.xy; let r = length(d); if (r < A.z || r > A.w) { continue; } let u = (atan2(d.y, -d.x)-w.x)/(w.y-w.x); if (u < 0. || u > 1.) { continue; }
    let p1 = acos(1.-2.*u)/6.2831853; let p2 = 1.-p1; let p = t.x/t.y; var e = vec2f(t.x+t.z-p2*t.y, t.w-1.); if (p > p2) { e = vec2f((p-p2)*t.y, t.w+.5); } else if (p > p1) { e = vec2f((p-p1)*t.y, t.w); } if (e.x < o.x) { o = e; } } return o; }
fn tropfen(q: vec2f, m: f32, saat: f32, lauf: f32, zug: f32, e: f32) -> vec4f { // xy Neigung, z Deckung, w Abstand zur Mitte
  var o = vec4f(0.); for (var i = 0; i < 3; i++) { let g = vec3f(.0062, .0115, .023)[i]; if (e > g*.5) { continue; } let c = q/g+f32(i)*7.3; let z = floor(c); let h = hz2(z+saat*3.7+f32(i)*31.); let da = m*vec3f(.80,.62,.42)[i]-hz(z*1.31+saat*5.1+f32(i)*11.); if (da <= 0.) { continue; } let r = (.16+.27*h.x)*min(1., .35+da*3.); let d = (c-z-.5-(h-.5)*(1.-2.2*r))*vec2f(1., .86); let l = length(d)/r; if (l < 1.) { let a = smoothstep(1., .80, l); if (a > o.z) { o = vec4f(d/r, a, l); } } }
  if (m > .3 && e < .006) { let g = .036; let s = floor(q.x/g+.5); let h = hz2(vec2f(s, 7.+saat*0.)); let y = (q.y-lauf*(.6+.8*h.x))/.42+h.y*9.; let z = floor(y); let k = hz2(vec2f(s*1.7, z)); if (k.x < m*.75) { let x = q.x-(s+(k.y-.5)*.6)*g-.0035*sin(q.y*34.+h.y*40.)-.002*sin(q.y*91.+k.y*9.); let f = (y-z-.5)*.42; let ab = -f*zug; let kopf = length(vec2f(x, f*.72))/.0052; if (kopf < 1.) { o = vec4f(x/.0052, f*.72/.0052, smoothstep(1.,.8,kopf), kopf); } else if (ab > 0. && ab < .17) { let w = .0021*(1.-ab/.17)*(.7+.5*sin(q.y*260.+k.x*30.)); let l = abs(x)/max(w,1e-5); if (l < 1.) { let a = smoothstep(1.,.6,l)*.8; if (a > o.z) { o = vec4f(x/w*.8, 0., a, l); } } } } } return o; }
fn scheibeNass(v: FV, V: vec3f, nl: vec3f, unten: vec3f) -> vec4f { // Farbe schon mal Deckung
  let e = length(v.p)*F.par.w; let R = F.wis[0]; let x = v.l.x-R.x; let z = v.l.z-R.y; let u = x*R.z+z*R.w; let h = x*R.w-z*R.z; let nass = F.wis[1]; let vorn = abs(nl.y) < .78 && abs(h) < .30 && u > -.12 && u < F.wis[6].y+.15; var q = vec2f(v.l.y, u); var m = nass.x; var saat = 0.; var film = 0.;
  let s = sin(F.fzg.w); let c = cos(F.fzg.w); let vor = vec3f(s, c, 0.); let li = vec3f(-c, s, 0.); var A = li; var B = vor*R.z+vec3f(0.,0.,R.w); var T: vec4f;
  if (vorn) { let w = scheibeFrei(q); if (w.x < 98.) { m = min(m, 1.-exp(-w.x*(nass.y*.85+.02))); saat = w.y+1.; film = (1.-smoothstep(0.,.30,w.x))*min(1.,nass.x*2.)*(.35+.65*rausch(vec2f(length(q-F.wis[2].xy)*210., 3.))); } T = tropfen(q, m, saat, nass.z, F.wis[6].x, e); }
  else { B = vec3f(0.,0.,1.); if (abs(nl.y) > .6) { q = v.l.xz; A = vor; } else { q = v.l.yz; } T = tropfen(q, m*.8, 2., -F.kam.w*.022, -1., e); }
  let k = A*T.x+B*T.y; let d = normalize(V-k*1.05); var f = umgeb(d, .04, v.p, unten)*(1.12-.62*T.w*T.w)+F.sonnF.rgb*pow(max(dot(normalize(V-k*.5),F.sonne.xyz),0.),60.)*.8; f += (F.ambO.rgb*.35)*smoothstep(.55,.15,length(vec2f(T.x+.35, T.y-.45))); f = mix(f, (F.ambO.rgb*.95+F.sonnF.rgb*.25)*vec3f(1.,1.02,1.05), nass.w*.85); let a = T.z*mix(.82, .95, nass.w);
  let fa = film*.16*(1.-a); return vec4f(kurve(f)*a+kurve(F.ambO.rgb*.6)*fa, a+fa); }
@fragment fn glasF(v: FV) -> @location(0) vec4f { let V = normalize(v.p); let nl = normalize(cross(dpdx(v.l), dpdy(v.l))+vec3f(1e-12)); if (abs(v.m.z-2.) > .5) { let k = .20; return vec4f(fertig(schattiere(v, V, F.fzg.z).rgb, v.p).rgb*k, k); } // Rotoren verwischt
  var n = normalize(v.n); if (dot(n,V) > 0.) { n = -n; } let nk = max(-dot(n,V),0.); let fk = clamp(.045+.955*pow(1.-nk,5.), 0., 1.); let R = reflect(V,n); let zuB = max(v.p.z-F.fzg.z,.02); let bp = v.p.xy+R.xy*(zuB/max(-R.z,.12)); let sh = schatten(v.p,n); let c = umgeb(R, 0., v.p, foto(bp, vec2f(.6,0.), vec2f(0.,.6))*licht(vec3f(0.,0.,1.),.6)*.84)*fk+F.sonnF.rgb*max(dot(n,F.sonne.xyz),0.)*sh*glanz(n, V, .06)*.045; var tr = vec4f(0.); if (F.wis[1].x > 0. && v.m.z > 2.1) { tr = scheibeNass(v, V, nl, foto(bp, vec2f(.6,0.), vec2f(0.,.6))*licht(vec3f(0.,0.,1.),1.)*.8); } let sp = sprung(v); if (sp > 0.) { let w = vec4f(kurve(licht(n, sh)*.62), 1.)*sp; tr = tr*(1.-sp)+w; } if (F.ambU.w > .5) { return vec4f(kurve(c*.10), .07)*(1.-tr.a)+tr; } let du = dunst(v.p); let ton = 1.-v.c.rgb; let a = clamp(fk+.10+dot(ton,vec3f(.33))*.72, 0., 1.);
  return vec4f(kurve(c*du.a+du.rgb*a), a)*(1.-tr.a)+tr;
}

/* ---------- Himmel ---------- */
struct MV { @builtin(position) o: vec4f, @location(0) d: vec3f }
@vertex fn himU(@builtin(vertex_index) i: u32) -> MV { let q = vec2f(f32((i<<1u)&2u), f32(i&2u))*2.-1.; var a: MV; a.o = vec4f(q, 0., 1.); let M = S.vp; let X = vec3f(M[0][0],M[1][0],M[2][0]); let Y = vec3f(M[0][1],M[1][1],M[2][1]); let t = vec3f(M[0][3],M[1][3],M[2][3]); let D = cross(Y,t); a.d = (D*q.x+cross(t,X)*q.y+cross(X,Y))/dot(X,D); return a; } // gilt auch für schiefe Ausschnitte (Rückspiegel)
@vertex fn himV(@builtin(vertex_index) i: u32) -> MV { let q = vec2f(f32((i<<1u)&2u), f32(i&2u))*2.-1.; var a: MV; a.o = vec4f(q, 0., 1.); a.d = F.ecke[0].xyz+F.ecke[1].xyz*q.x+F.ecke[2].xyz*q.y; return a; }
fn wolke(p: vec2f) -> f32 { var s = 0.; var a = .5; var q = p; for (var i = 0; i < 5; i++) { s += a*rausch(q); q = q*2.03+vec2f(17.,9.); a *= .5; } return s; }
@fragment fn himF(v: MV) -> @location(0) vec4f {
  let d = normalize(v.d); var c = himmel(d); let s = dot(d,F.sonne.xyz); c += F.sonnF.rgb*smoothstep(.99985,.99995,s)*8.*F.sonne.w; if (F.par.x > .3) { let q = floor(d*420.); c += vec3f(step(.9985,hz(q.xy+q.z*7.)))*F.par.x*.6*smoothstep(.02,.3,d.z); }
  if (d.z > .015 && F.wald.w > .5) { let p = d.xy/(d.z+.06)*.95+F.kam.xy*.00012+F.kam.w*.0014; let w = wolke(p*1.1); let q = F.wet[0].x; let zu = clamp(q, 0., 1.); let di = smoothstep(.50-.44*q,.74-.34*q,w)*smoothstep(.015,.14,d.z); if (di > .003) { let w2 = wolke(p*1.1+F.sonne.xy*.10); let hell = clamp(mix(.86, 1.02, zu)+(w-w2)*mix(2.6, 1.5+max(q-1.,0.)*7., zu)-di*.10, .5, 1.25); c = mix(c, (F.sonnF.rgb*.53*F.sonne.w+F.ambO.rgb*.55)*hell, di*.92); } }
  let t = nebel(d, 60000.); if (t < .999) { let g = 1.-exp(-pow(nbWeit*F.hor.w, 1.15)); c = c*t+mix(F.wet[3].rgb*nbHell, F.hor.rgb, g)*(1.-t); }
  return vec4f(kurve(c*auge()), 1.);
}
/* ---------- Regen und Schneefall ----------
   Alles entsteht hier, ohne Daten vom Hauptprogramm: Jeder Tropfen fällt in einem Würfel um die Kamera und kommt oben wieder herein. Gezeichnet wird ein Strich in seiner Richtung, von der fahrenden Kamera aus gesehen; darum kommt er einem bei Tempo entgegen.
   Ein Achtel der Regentropfen sind Spritzer am Boden. Unter Dächern, Brücken und im Tunnel fällt nichts */
struct NV { @builtin(position) o: vec4f, @location(0) q: vec2f, @location(1) @interpolate(flat) c: vec4f, @location(2) @interpolate(flat) art: f32 }
fn hoeheVon(p: vec2f) -> f32 { if (F.wet[5].w < .5) { return 0.; } let q = (p-F.bk.xy)/F.bk.z; if (any(abs(q) > vec2f(.99))) { return 0.; } return textureLoad(hoeheT, vec2i((q*vec2f(.5,-.5)+.5)*1024.), 0).r; }
@vertex fn niedV(@builtin(vertex_index) i: u32, @builtin(instance_index) n: u32) -> NV {
  var a: NV; a.o = vec4f(0.,0.,0.,1.); let nr = f32(n); let h = vec3f(hz(vec2f(nr,1.7)), hz(vec2f(nr*.37,5.3)), hz(vec2f(nr*.71,9.1))); let e = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i]; let t = F.kam.w; a.q = e;
  let flocke = f32(n&255u)/255. < F.wet[0].z/max(F.wet[0].y+F.wet[0].z, .001); let hell = (mix(F.hor.rgb, F.zen.rgb, .25)*.55+F.ambO.rgb*.62); var p: vec3f;
  if (!flocke && (n&7u) == 1u) { let L = 17.; let ph = t*3.1+h.z*7.; let k = floor(ph); let f = fract(ph); let z = hz2(vec2f(nr*.13, k*.73)); p = vec3f((fract(z-F.kam.xy/L)-.5)*L, 0.); let b = hoeheVon(p.xy); if (b == 0.) { return a; } p.z = b-F.kam.z+.01; let g = .012+.045*f; let r = normalize(vec2f(-p.y,p.x)+1e-4); p += vec3f(r*e.x*g*1.3, (e.y+1.)*g*.8); if (F.ambU.w > .5 && length(p.xy) < 1.6) { return a; } a.o = S.vp*vec4f(p,1.); a.c = vec4f(hell*1.1+lampe(p, normalize(-p))*.5, .40*(1.-f)*(1.-smoothstep(6.,8.5,length(p.xy)))); a.art = 2.; return a; }
  let fern = (n&3u) == 0u; let L = select(select(13., 46., fern), select(11., 34., fern), flocke); let wind = F.wet[3].w; let boe = vec2f(.80,.60)*wind*(.8+.4*h.z); var v = vec3f(boe*.55, -(7.6+2.4*h.x)); if (flocke) { v = vec3f(boe*.9, -(1.0+.7*h.x)); }
  var q = h*L+v*t-F.kam.xyz; if (flocke) { q += vec3f(sin(t*(.7+h.y)+h.x*40.), cos(t*(.9+h.z)+h.y*40.), .3*sin(t*1.7+h.z*40.))*(.25+.35*h.y); } p = (fract(q/L)-.5)*L; let d = length(p);
  let b = hoeheVon(p.xy); if (b != 0. && F.kam.z+p.z < b) { return a; } let tu = tunnelKarte(p.xy); if (tu.x > -.3 && tu.w >= 0. && p.z-F.tun[2].x < tu.z && p.z-F.tun[2].x > tu.y-1.) { return a; } if (F.wet[4].w > 0. && b == 0.) { return a; }
  { let r = p-F.fzg.xyz; let s = sin(F.fzg.w); let c = cos(F.fzg.w); let l = vec2f(r.x*s+r.y*c, r.x*c-r.y*s); if (F.ambU.w > .5 && ((abs(l.x) < F.fzg2.x+.3 && abs(l.y) < F.fzg2.y+.15 && r.z < 2.1) || d < .7)) { return a; } } // nicht in die Kabine
  let vr = v-F.wet[4].xyz; let gr = select(.0016, .0055+.006*h.y*h.y, flocke); var st = vr*select(.030, .009, flocke)*.5; if (length(st) < gr) { st = vr/max(length(vr),.01)*gr; } let br = max(gr, d*F.par.w*select(.55, .62, flocke)); let al = min(1., gr/br*select(2.2, 1.2, flocke));
  let ax = st+normalize(st)*br*select(0., 1., flocke); let seit = normalize(cross(ax, p)+1e-5)*br; let wo = p+ax*e.y+seit*e.x; a.o = S.vp*vec4f(wo,1.); let rand = smoothstep(.5,.40,max(max(abs(p.x),abs(p.y)),abs(p.z))/L)*smoothstep(.25,.9,d);
  a.c = vec4f(select(hell*1.12, vec3f(1.02,1.04,1.08)*(F.ambO.rgb*.95+F.sonnF.rgb*.3), flocke)+lampe(p, normalize(-p))*select(.45,.8,flocke), al*rand*select(.46, .92, flocke)); a.art = select(0., 1., flocke); return a;
}
@fragment fn niedF(v: NV) -> @location(0) vec4f { var a = v.c.a; if (v.art > 1.5) { let r = vec2f(v.q.x, v.q.y*.5+.5); a *= smoothstep(1.,.3,length(r))*smoothstep(.25,.6,abs(r.x)+.35*r.y); } else if (v.art > .5) { a *= smoothstep(1.,.35,length(v.q)); } else { a *= (1.-v.q.x*v.q.x)*smoothstep(1.,.4,abs(v.q.y)); } if (a < .004) { discard; } return vec4f(kurve(v.c.rgb)*a, a); }

/* ---------- Cockpit: Bildschirm hinter dem Lenkrad (cockpit.js) ---------- */
struct CK { @builtin(position) o: vec4f, @location(0) uv: vec2f }
@vertex fn cockV(@builtin(vertex_index) i: u32) -> CK { let k = array<u32,6>(0u,1u,2u,2u,1u,3u)[i]; var a: CK; a.uv = vec2f(f32(k&1u), f32(k>>1u)); a.o = S.vp*vec4f(cockE[k].xyz, 1.); return a; }
@fragment fn cockF(v: CK) -> @location(0) vec4f { let a = dpdx(v.uv)*.25; let b = dpdy(v.uv)*.25; var c = vec4f(0.); for (var i = 0; i < 4; i++) { c += textureSampleLevel(cockT, glatt, clamp(v.uv+a*f32((i&1)*2-1)+b*f32((i>>1)*2-1), vec2f(.002), vec2f(.998)), 0.)*.25; } if (c.a < .02) { discard; } return vec4f(c.rgb*cockE[0].w, c.a); } // leuchtet selbst: kein Schatten, kein Dunst

/* Fahrzeugklang: läuft im AudioWorklet. Motoren als Zündimpulse durch Auspuffrohre, dazu Reifen, Wind, Kette, Rotoren */
class Klang extends AudioWorkletProcessor {
  constructor() {
    super(); this.z = { art: -1, em: 0, u: 0, last: 0, v: 0, bo: 0, qu: 0, ein: 0, tk: 0, innen: 0, an: 0, luft: 0, brems: 0, vk: 0, vkv: 0, vkl: 0 }; this.g = { ...this.z }; this.ph = 0; this.r = 1; this.L = new Float32Array(8192); this.li = 0; this.sch = 0; this.schF = 60; this.kl = 0; this.tick = 0; this.f = new Float64Array(64); this.rot = [0, .3, .6, .8]; this.kn = 0; this.wh = 0; this.sprung = 0; this.lauf = 0; this.zyl = []; this.jit = []; this.kette = 0; this.dau = [0, 0, 0, 0]; this.sq = [0, 0]; this.blub = 0; this.bw = [0, 0, 0, 0]; this.pg = 0; this.pr = 0; this.pt = 0; this.sur = 0; this.hu = null; this.t = 0;
    this.port.onmessage = ({ data: d }) => { if (d.schlag) { this.sch = Math.min(1.2, d.schlag); this.schT = 0; } if (d.schalt) this.kl = 1; if (d.hupe) this.hu = { art: d.hupe, t: 0 }; if (d.z) { if (d.z.art !== this.g.art) { this.L.fill(0); this.sprung = 1; } Object.assign(this.g, d.z); } };
  }
  rausch() { this.r = Math.imul(this.r, 1664525)+1013904223|0; return this.r/2147483648; }
  tief(i, x, f) { const a = 1-Math.exp(-6.2832*f/sampleRate); return this.f[i] += a*(x-this.f[i]); } // einfacher Tiefpass
  band(i, x, f, q) { const k = 2*Math.sin(Math.PI*Math.min(f, sampleRate*.22)/sampleRate), y = this.f; y[i] += k*y[i+1]; const h = x-y[i]-q*y[i+1]; y[i+1] += k*h; return y[i+1]; } // Zustandsfilter
  process(_, [aus]) {
    const n = aus[0].length, z = this.z, g = this.g, sr = sampleRate, MOT = { 1: { max: 10200, zyl: [0, .375], roh: [.0066, .0072], laut: .95, hall: .0128, tb: 900 }, 2: { max: 7400, zyl: [0, 1/6, 2/6, 3/6, 4/6, 5/6], roh: [.0044, .0047, .0050, .0045, .0048, .0051], laut: .80, hall: .0106, tb: 720 }, 3: { max: 2350, zyl: [0, .25, .5, .75], roh: [.0088, .0094, .0091, .0097], laut: .95, hall: .0190, tb: 520 } };
    if (g.art !== z.art) { if (z.an > .02 && z.art >= 0) g.anSoll = 0; else { z.art = g.art; z.u = g.u; } }
    for (let i = 0; i < n; i++) {
      const s = .0009, sl = .0022; z.u += (g.u-z.u)*s; z.last += (g.last-z.last)*sl; z.em += ((g.em || 0)-z.em)*.0006; z.v += (g.v-z.v)*s; z.qu += (g.qu-z.qu)*.0012; z.ein += (g.ein-z.ein)*s; z.tk += (g.tk-z.tk)*s; z.innen += (g.innen-z.innen)*.0004; z.an += ((g.art === z.art ? g.an : 0)-z.an)*.0012; z.luft += (g.luft-z.luft)*.002; z.brems += (g.brems-z.brems)*.001; z.vk += ((g.vk || 0)-z.vk)*.0004; z.vkv += ((g.vkv || 0)-z.vkv)*.0004; z.vkl += ((g.vkl || 0)-z.vkl)*.0004;
      const R1 = this.rausch(), v = Math.abs(z.v); let y = 0, st = 0; this.t += 1/sr;
      const m = MOT[z.art];
      if (m) { // Motor
        const rpm = Math.max(300, z.u*m.max); this.ph += rpm/120/sr; if (this.ph >= 1) { this.ph -= 1; for (let k = 0; k < m.zyl.length; k++) this.jit[k] = 1+(this.rausch())*(z.art === 1 ? .13 : .08)*(1.3-z.last*.5); } let puls = 0, klopf = 0, ans = 0; const last = .46+.54*z.last;
        for (let k = 0; k < m.zyl.length; k++) { let p = this.ph-m.zyl[k]; if (p < 0) p += 1; const w = Math.min(.20, .0075*rpm/120); if (p < w) { const q = p/w; puls += (this.jit[k] || 1)*Math.sin(Math.PI*Math.pow(q, .36+.26*Math.min(1, rpm/3200)))*(1-q*.75)*(1+(.35*last+.25*(1-z.last))*this.rausch()); } const kw = Math.min(.035, .0022*rpm/120); if (p < kw) klopf += 1-p/kw; if (p > .5 && p < .75) ans += Math.sin((p-.5)*12.566); }
        // Rohre: Echo aus Krümmer und Endtopf
        const L = this.L, M = 8191, li = this.li = (this.li+1)&M, d1 = m.roh[Math.floor(this.ph*m.roh.length)%m.roh.length]*sr, d2 = m.hall*sr, lies = d => { const a = Math.floor(d), b = d-a; return L[(li-a)&M]*(1-b)+L[(li-a-1)&M]*b; }; const e1 = lies(d1), e2 = lies(d2); const roh = puls*last*Math.min(2.2, Math.sqrt(.2/Math.min(.20, .0075*rpm/120))); L[li] = roh-.42*this.tief(0, e1, 2600)-.30*this.tief(1, e2, 1500);
        const x = L[li]-this.tief(2, L[li], 24); const w0 = this.tief(3, x, 120+rpm*.016), wuc = w0-this.tief(7, w0, 58), mitte = this.band(4, x, m.tb*(.75+.5*z.u), .55), hell = x-this.tief(6, x, 1700+2600*z.last);
        const ansaug = this.band(8, this.rausch()*(.25+ans)*z.last+ans*.12*z.last, 380+rpm*.055, .5);
        if (z.art === 1) y = wuc*.95+mitte*1.05+hell*(.10+.14*z.last)+ansaug*.24+this.band(10, R1, 3200+rpm*.12, .5)*.012*(.3+z.u);
        else if (z.art === 2) y = wuc*1.25+mitte*.86+hell*(.07+.12*z.last)+ansaug*.42+Math.sin(this.lauf += 6.2832*rpm/60*5.5/sr)*.010*z.u;
        else { const kl = klopf*this.rausch(); y = wuc*.55+mitte*1.15+this.band(12, kl, 1500, .35)*.40*(.6+.4*z.last)+this.band(14, kl, 3300, .3)*.15+ansaug*.20+Math.sin(this.lauf += 6.2832*(2600+3900*z.last*z.u)/sr)*.0045*z.last*(1+.2*R1); }
        y = Math.tanh(y*(.85+.55*z.last))*m.laut*(.40+.34*z.last+.20*z.u)*[0, 1.15, 1.45, 1.2][z.art]*(1+1.1*(1-Math.min(1, z.u*(z.art === 3 ? 1.2 : 2.4)))); if (this.lauf > 1e5) this.lauf -= 6.2832*15000;
        // Schaltgeräusch
        if (this.kl > .001) { y += this.band(16, R1*this.kl, 620, .4)*.35; this.kl *= 1-26/sr; }
      } else if (z.art === 4) { // Rotoren: vier leicht verstimmte Blattfolgen, Motorpfeifen, Luftrauschen
        let t = 0; for (let k = 0; k < 4; k++) { const f0 = (168+[0, 3.1, -2.4, 5.3][k])*(.80+.55*z.u)*(1+.006*Math.sin(this.t*(3.1+k*1.7)+k)); this.rot[k] = (this.rot[k]+f0/sr)%1; const p = 6.2832*this.rot[k]; const b = Math.sin(p)+.62*Math.sin(2*p+.6)+.42*Math.sin(3*p+1.3)+.30*Math.sin(4*p+.4)+.20*Math.sin(5*p)+.15*Math.sin(6*p+2)+.10*Math.sin(8*p); t += b*.055+Math.sin(p*7)*.012; if (k & 1) st += b*.012; else st -= b*.012; }
        y = t+this.band(18, R1*(1+.6*Math.sin(6.2832*this.rot[0])), 900+1500*z.u, .7)*.055;
      } else if (z.art === 0) { // Velo: Freilauf, Kette
        const umd = v/2.168; if (z.ein < .5 && v > .4) { this.tick += umd*30/sr; if (this.tick >= 1) { this.tick -= 1; this.kn = 1; } } this.kn *= 1-900/sr; const kl = this.band(20, this.kn*(.7+.3*R1), 3900, .16)*.9+this.band(22, this.kn*R1, 6200, .3)*.35; y += kl*.16*(1-z.ein);
        this.kette += z.tk/6.2832*42/sr; if (this.kette >= 1) { this.kette -= 1; this.wh = .6+.4*R1; } this.wh *= 1-420/sr; y += this.band(24, this.wh*R1, 2700, .5)*.075*z.ein+this.band(26, R1, 1500, .6)*.004*z.ein*Math.min(1, z.tk/5);
        if (z.em > .01) { this.sur = (this.sur+(90+v*34)/sr)%1; const p = 6.2832*this.sur; y += this.tief(63, Math.sin(p)+.45*Math.sin(2*p+.7)+.22*Math.sin(3*p+1.9)+.10*Math.sin(5*p), 1500)*.016*z.em*Math.min(1, .25+v*.2); } // E-Bike: leises Surren des Nabenmotors
      }
      // Abrollen je nach Belag
      if (z.art >= 0 && z.art < 4) { const kraft = [.30, .95, 1.0, 1.5][z.art], w = (1-Math.min(1, z.luft*6))*Math.min(1, v/2), bw = this.bw; let a = 0; for (let b = 0; b < 4; b++) bw[b] += ((g.bo === b ? 1 : 0)-bw[b])*.00012; // Belagwechsel über rund 0,2 s
        if (bw[0] > .004) a += bw[0]*(this.band(28, R1, (z.art === 0 ? 1500 : 760)+v*14, .75)*(z.art === 0 ? .013 : .0062)*Math.pow(v, 1.12)+this.tief(30, R1, 190)*.020*Math.min(v, 30)**.8);
        if (bw[1] > .004) { if (this.rausch() > 1-Math.min(.05, .004+v*.0022)) this.dau[0] = Math.min(1, this.dau[0]+.25+.45*Math.abs(this.rausch())); this.dau[0] *= 1-420/sr; this.pg += (this.dau[0]-this.pg)*.02; this.pr += (Math.abs(this.rausch())-this.pr)*.0004; // Steinchen: viele kleine, weich einsetzende Körner, langsam unruhig
          const k = this.pg*(.55+.9*this.pr); a += bw[1]*(this.band(32, R1*k, 880+v*9, .9)*.29+this.tief(61, this.band(34, R1*k, 1750, 1.1), 2400)*.105+this.tief(62, R1, 240)*.038*Math.min(v, 22)**.7)*Math.min(1, .45+v*.045); }
        if (bw[2] > .004) { this.pt = (this.pt+v*.33/sr)%1; a += bw[2]*(this.band(36, R1, 480, 1)*.0062*Math.min(v, 22)+this.band(38, R1*(.72+.28*Math.sin(6.2832*this.pt)), 1250, 1)*.0024*Math.min(v, 18)+this.tief(40, R1, 90)*.024*Math.min(v, 14)**.7); } // eigene Phase: mit der Laufzeit malgenommen wurde aus dem Streifen nach Minuten ein Flattern
        if (bw[3] > .004) { this.blub += (Math.abs(this.rausch())-this.blub)*.0009*(1+v*.3); a += bw[3]*(this.band(42, R1*(.3+2.2*this.blub), 1000, .7)*.030*Math.min(v+1, 12)+this.band(44, R1, 3400, .6)*.011*Math.min(v, 12)); }
        y += a*kraft*w*(z.art === 3 && g.bo === 0 ? 1+.8*Math.sin(this.t*v*24) : 1);
        if (z.qu > .01) { const f0 = (g.art === 1 ? 980 : 760)*(1+.05*Math.sin(this.t*31)+.03*R1); this.sq[0] = (this.sq[0]+f0/sr)%1; this.sq[1] = (this.sq[1]+f0*1.335/sr)%1; const q = this.band(46, (this.sq[0]*2-1)*.5+(this.sq[1]*2-1)*.35+R1*.45, 1350, .35); y += q*.17*z.qu*z.qu; }
        if (z.art === 0 && z.brems > .1 && v > 1) y += this.band(48, R1, 2300, .25)*.020*z.brems*Math.min(1, v/5);
      }
      const wind = this.band(50, R1, 220+v*13, .9)*Math.min(.00036*v*v, .34)*(z.art === 0 || z.art === 1 || z.art === 4 ? 1 : .45); y += wind; st += wind*.35*this.rausch()*.2;
      if (z.vk > .002) { const q = (this.band(58, R1, 430+z.vkv*24, .7)*.16+this.tief(60, R1, 150)*.30)*z.vk; y += q; st += q*z.vkl*.7; } // vorbeifahrende Autos: Rollgeräusch und etwas Motor
      if (this.sch > .002) { this.schT += 1/sr; y += (Math.sin(6.2832*(62+40*Math.exp(-this.schT*30))*this.schT)*.75+this.band(52, R1, 480, .5)*.5)*this.sch; this.sch *= 1-13/sr; }
      if (this.hu) { const h = this.hu, t = h.t += 1/sr; let q = 0; if (h.art === 1) for (const t0 of [0, .17]) { if (t >= t0) { const u = t-t0; for (const [f, a, d] of [[2093,1,4],[4210,.5,7],[6380,.26,11],[3140,.18,9]]) q += Math.sin(6.2832*f*u)*a*Math.exp(-u*d)*.11; } } else { const [a, b] = h.art === 2 ? [415, 523] : [330, 392], hk = Math.min(1, t*60)*Math.min(1, Math.max(0, .55-t)*40); const s2 = f => { const p = (f*t)%1; return Math.tanh((Math.sin(6.2832*p)+.5*Math.sin(12.566*p)+.35*Math.sin(18.85*p))*2.2); }; q = (s2(a)+s2(b))*.12*hk; } y += q; if (t > 1.4) this.hu = null; }
      if (z.innen > .01) { const d = this.tief(54, y, 700)*1.15; y = y*(1-z.innen)+d*z.innen; }
      y *= z.an; aus[0][i] = Math.tanh((y+st*z.an)*.9)*.8; if (aus[1]) { const e = this.tief(56, y, 9000); aus[1][i] = Math.tanh((e-st*z.an)*.9)*.8; }
    }
    return true;
  }
}
registerProcessor("klang", Klang);

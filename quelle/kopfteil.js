const $ = id => document.getElementById(id);
const TILES = "https://3d.geo.admin.ch/", WMTS = "https://wmts.geo.admin.ch/1.0.0/", API = "https://api3.geo.admin.ch/rest/services/";
const ORTE = [
  // Name, lat, lon, Blickrichtung (Grad)
  ["Dorfzentrum", 47.204206, 9.443315, 261],
  ["Bei der Kirche", 47.20343, 9.43991, 60],
  ["Gasenzen", 47.21040, 9.44870, 205],
  ["Sportplatz", 47.20690, 9.45165, 200],
  ["Simmi", 47.19962, 9.44868, 80],
  ["Bergstrasse oberhalb Gams", 47.20210, 9.43197, 70],
  ["Brücke über den Dorfbach", 47.202929, 9.443790, 45],
  ["Simmibrücke Richtung Haag", 47.207129, 9.468126, 80],
  ["Rheindamm", 47.206437, 9.495234, 24]
];

/* ---------- Ladeanzeige ---------- */
const statusZeilen = {};
function status(name, text) {
  if (!statusZeilen[name]) {
    const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
    a.textContent = name; li.append(a, b); $("status").append(li); statusZeilen[name] = b;
  }
  statusZeilen[name].textContent = text;
}
function fatal(text) { $("fehler").hidden = false; $("fehler").textContent = text; }
let meldTimer;
function melde(t) { $("meldung").textContent = t; $("meldung").classList.add("an"); clearTimeout(meldTimer); meldTimer = setTimeout(() => $("meldung").classList.remove("an"), 1900); }

// Ping marker (Z): drops a beacon where you look, shown as a labelled diamond with the distance. One ping at a time.
import * as THREE from 'three';
import { SEA } from './config.js';

const LIFE = 10, FAR = 600;
const _v = new THREE.Vector3(), _d = new THREE.Vector3();

export class Ping {
  constructor(G) {
    this.g = G; this.t = 0; this.x = 0; this.y = 0; this.z = 0;
    this.el = document.createElement('div');
    this.el.id = 'ping'; this.el.style.display = 'none';
    document.body.appendChild(this.el);
  }
  drop() {
    const G = this.g, cam = G.camera;
    cam.getWorldDirection(_d);
    const o = cam.position;
    const hit = G.world.pick(o.x, o.y, o.z, _d.x, _d.y, _d.z, FAR);
    let t = hit ? hit.t : (_d.y < -0.002 ? (SEA - o.y) / _d.y : 0);
    if (!(t > 1) || t > FAR) { G.ui.pickup('Nothing to ping there'); return; }
    this.x = o.x + _d.x * t; this.y = o.y + _d.y * t; this.z = o.z + _d.z * t;
    this.t = LIFE;
    G.ui.pickup('Ping placed');
    if (G.net && G.net.role) G.net.sendChat(`Ping at ${Math.round(this.x)}, ${Math.round(this.z)}`);
  }
  update(dt) {
    const el = this.el, G = this.g;
    if (this.t <= 0 || G.state !== 'play') { el.style.display = 'none'; this.t = G.state === 'play' ? 0 : this.t; return; }
    this.t -= dt;
    _v.set(this.x, this.y + 2, this.z).project(G.camera);
    if (this.t <= 0 || _v.z > 1) { el.style.display = 'none'; return; }
    const c = G.camera.position, dist = Math.round(Math.hypot(this.x - c.x, this.y - c.y, this.z - c.z));
    const px = Math.min(innerWidth - 30, Math.max(30, (_v.x * 0.5 + 0.5) * innerWidth)), py = Math.min(innerHeight - 30, Math.max(30, (-_v.y * 0.5 + 0.5) * innerHeight));
    el.style.display = '';
    el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`;
    el.textContent = `◆ ${dist}m`;
  }
}

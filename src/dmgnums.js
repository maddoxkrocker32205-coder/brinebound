// Floating damage numbers: pooled DOM labels pinned to a world point, drifting up and fading.
import * as THREE from 'three';

const MAX = 24, LIFE = 0.9, RANGE = 220;
const _v = new THREE.Vector3();

export class DamageNumbers {
  constructor(G) {
    this.g = G; this.items = [];
    this.root = document.createElement('div');
    this.root.id = 'dmgnums';
    document.body.appendChild(this.root);
    for (let i = 0; i < MAX; i++) {
      const el = document.createElement('div');
      el.className = 'dn'; el.style.display = 'none';
      this.root.appendChild(el);
      this.items.push({ el, t: 0, x: 0, y: 0, z: 0, ox: 0 });
    }
    this.next = 0;
  }
  spawn(x, y, z, amount, tone = '') {
    const G = this.g;
    if (G.state !== 'play' || amount < 0.5) return;
    if (Math.hypot(x - G.camera.position.x, z - G.camera.position.z) > RANGE) return;
    G.ui.hitMarker(amount >= 25);
    const it = this.items[this.next]; this.next = (this.next + 1) % MAX;
    it.t = LIFE; it.x = x; it.y = y; it.z = z; it.ox = (Math.random() - 0.5) * 40;
    const big = amount >= 25;
    it.el.textContent = Math.round(amount);
    it.el.className = 'dn' + (tone ? ' ' + tone : '') + (big ? ' big' : '');
    it.el.style.display = '';
  }
  update(dt) {
    const cam = this.g.camera;
    for (const it of this.items) {
      if (it.t <= 0) continue;
      it.t -= dt;
      if (it.t <= 0) { it.el.style.display = 'none'; continue; }
      const k = 1 - it.t / LIFE;
      _v.set(it.x, it.y + k * 1.6, it.z).project(cam);
      if (_v.z > 1) { it.el.style.display = 'none'; continue; }
      it.el.style.display = '';
      const px = (_v.x * 0.5 + 0.5) * innerWidth + it.ox, py = (-_v.y * 0.5 + 0.5) * innerHeight;
      it.el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%) scale(${(1 + (1 - k) * 0.25).toFixed(2)})`;
      it.el.style.opacity = k < 0.6 ? 1 : (1 - k) / 0.4;
    }
  }
}

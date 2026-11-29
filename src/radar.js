// Corner radar: player-up view of nearby ships, the Storm Royale circle and your ping.
const SIZE = 180, RANGE = 300;

export class Radar {
  constructor(G) {
    this.g = G; this.t = 0;
    this.cv = document.createElement('canvas');
    this.cv.id = 'radar'; this.cv.width = this.cv.height = SIZE;
    this.cv.style.display = 'none';
    document.body.appendChild(this.cv);
    this.cx = this.cv.getContext('2d');
  }
  update(dt) {
    const G = this.g, cv = this.cv;
    if (G.state !== 'play') { cv.style.display = 'none'; return; }
    cv.style.display = '';
    this.t -= dt; if (this.t > 0) return; this.t = 0.1;
    const ctx = this.cx, R = SIZE / 2, k = R / RANGE, ref = G.fleet.ref(), yaw = G.player.yaw;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // world offset to radar px: forward (-sin, -cos) points up
    const to = (wx, wz) => { const dx = wx - ref.x, dz = wz - ref.z; return [R + (dx * c - dz * s) * k, R + (dx * s + dz * c) * k]; };
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save(); ctx.beginPath(); ctx.arc(R, R, R - 2, 0, 7); ctx.clip();
    ctx.fillStyle = 'rgba(12,22,27,.72)'; ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(R, R, R / 2, 0, 7); ctx.stroke();
    const ro = G.royale;
    if (ro && ro.active && !ro.over) {
      const [x, y] = to(ro.cx, ro.cz);
      ctx.strokeStyle = '#9b4dff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, ro.r * k, 0, 7); ctx.stroke();
    }
    for (const sh of G.hollows) {
      if (sh.sinking) continue;
      const [x, y] = to(sh.pos.x, sh.pos.z);
      ctx.fillStyle = sh.kind === 'hollow' ? '#7a8' : '#ff5a4a';
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    const p = G.ping;
    if (p && p.t > 0) { const [x, y] = to(p.x, p.z); ctx.fillStyle = '#5fe0ff'; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(R, R - 7); ctx.lineTo(R + 5, R + 5); ctx.lineTo(R - 5, R + 5); ctx.fill();
    ctx.strokeStyle = 'rgba(216,173,82,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(R, R, R - 2, 0, 7); ctx.stroke();
  }
}

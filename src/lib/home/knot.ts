// Orthographic projection of a tube. Each circle perpendicular to the
// centreline projects to an ellipse. Paint distant sections first.
export function sections(lobes = 3, radius = 49, phase = 25) {
  const count = 360;
  const angle = (phase * Math.PI) / 180;
  const turns = lobes % 2 ? 2 : 1;
  return Array.from({ length: count }, (_, i) => {
    const t = (i * Math.PI * 2) / count;
    const r = 145 + 65 * Math.cos(lobes * t);
    const a = turns * t + angle;
    const z = Math.sin(lobes * t);
    const x = r * Math.cos(a);
    const y = r * Math.sin(a) * 0.85 + z * 32;
    const dr = -65 * lobes * z;
    const dx = dr * Math.cos(a) - turns * r * Math.sin(a);
    const dy =
      (dr * Math.sin(a) + turns * r * Math.cos(a)) * 0.85 +
      32 * lobes * Math.cos(lobes * t);
    const dz = 100 * lobes * Math.cos(lobes * t);
    const rotation = (Math.atan2(dy, dx) * 180) / Math.PI;
    const scale = Math.max(0.22, Math.abs(dz) / Math.hypot(dx, dy, dz));
    const transform = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotation.toFixed(2)})`;
    return { transform, z, rx: +(radius * scale).toFixed(2), ry: radius };
  }).sort((a, b) => a.z - b.z);
}

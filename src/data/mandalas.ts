import { MandalaDefinition, MandalaLayer } from '../types';

function createGeometricMandala(id: string, name: string, difficulty: 'easy' | 'medium' | 'hard', rings: number, wedges: number): MandalaDefinition {
  const paths: MandalaLayer[] = [];
  const cx = 500;
  const cy = 500;
  const maxRadius = 400;
  const radiusStep = maxRadius / rings;

  let pathIndex = 0;

  for (let r = 0; r < rings; r++) {
    const innerRadius = r * radiusStep;
    const outerRadius = (r + 1) * radiusStep;
    
    // Vary the number of wedges per ring for complexity
    const ringWedges = wedges * (r > 0 ? 2 : 1);
    const angleStep = (2 * Math.PI) / ringWedges;

    for (let w = 0; w < ringWedges; w++) {
      const startAngle = w * angleStep;
      const endAngle = (w + 1) * angleStep;

      // Calculate points for the wedge
      const p1x = cx + innerRadius * Math.cos(startAngle);
      const p1y = cy + innerRadius * Math.sin(startAngle);
      const p2x = cx + outerRadius * Math.cos(startAngle);
      const p2y = cy + outerRadius * Math.sin(startAngle);
      const p3x = cx + outerRadius * Math.cos(endAngle);
      const p3y = cy + outerRadius * Math.sin(endAngle);
      const p4x = cx + innerRadius * Math.cos(endAngle);
      const p4y = cy + innerRadius * Math.sin(endAngle);

      let d = '';
      if (innerRadius === 0) {
        // Center piece (pie slice)
        d = `M ${cx} ${cy} L ${p2x} ${p2y} A ${outerRadius} ${outerRadius} 0 0 1 ${p3x} ${p3y} Z`;
      } else {
        // Ring segment
        d = `M ${p1x} ${p1y} L ${p2x} ${p2y} A ${outerRadius} ${outerRadius} 0 0 1 ${p3x} ${p3y} L ${p4x} ${p4y} A ${innerRadius} ${innerRadius} 0 0 0 ${p1x} ${p1y} Z`;
      }

      // Add some decorative sub-paths if medium or hard
      paths.push({
        id: `path-${id}-${pathIndex++}`,
        d: d
      });

      if (difficulty === 'hard' && outerRadius > 100) {
        // Add a smaller inner circle/petal in the middle of the segment
        const midAngle = (startAngle + endAngle) / 2;
        const midRadius = (innerRadius + outerRadius) / 2;
        const cpX = cx + midRadius * Math.cos(midAngle);
        const cpY = cy + midRadius * Math.sin(midAngle);
        const petalRadius = radiusStep * 0.3;
        
        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${cpX - petalRadius} ${cpY} A ${petalRadius} ${petalRadius} 0 1 0 ${cpX + petalRadius} ${cpY} A ${petalRadius} ${petalRadius} 0 1 0 ${cpX - petalRadius} ${cpY} Z`
        });
      }
    }
  }

  return {
    id,
    name,
    difficulty,
    viewBox: '0 0 1000 1000',
    paths
  };
}

export const mandalas: MandalaDefinition[] = [
  createGeometricMandala('m1', 'Beginner Blossom', 'easy', 3, 6),
  createGeometricMandala('m2', 'Harmonic Circles', 'medium', 5, 8),
  createGeometricMandala('m3', 'Intricate Cosmos', 'hard', 7, 12),
  createGeometricMandala('m4', 'Zen Garden', 'medium', 4, 10),
  createGeometricMandala('m5', 'Solar Flare', 'hard', 6, 16),
];

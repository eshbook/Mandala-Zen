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

function createFloralMandala(id: string, name: string, difficulty: 'easy' | 'medium' | 'hard', layers: number, petals: number): MandalaDefinition {
  const paths: MandalaLayer[] = [];
  const cx = 500;
  const cy = 500;
  const maxRadius = 400;
  const radiusStep = maxRadius / layers;

  let pathIndex = 0;

  for (let r = 0; r < layers; r++) {
    const innerRadius = r * radiusStep;
    const outerRadius = (r + 1) * radiusStep;
    
    const layerPetals = petals * (r > 0 ? (r % 2 === 0 ? 2 : 1) : 1);
    const angleStep = (2 * Math.PI) / layerPetals;

    for (let w = 0; w < layerPetals; w++) {
      const startAngle = w * angleStep;
      const endAngle = (w + 1) * angleStep;
      const midAngle = (startAngle + endAngle) / 2;

      const p1x = cx + innerRadius * Math.cos(startAngle);
      const p1y = cy + innerRadius * Math.sin(startAngle);
      
      const p2x = cx + outerRadius * Math.cos(midAngle);
      const p2y = cy + outerRadius * Math.sin(midAngle);
      
      const p3x = cx + innerRadius * Math.cos(endAngle);
      const p3y = cy + innerRadius * Math.sin(endAngle);
      
      let d = '';
      if (innerRadius === 0) {
        // Center petal
        d = `M ${cx} ${cy} Q ${cx + outerRadius * Math.cos(startAngle)} ${cy + outerRadius * Math.sin(startAngle)} ${p2x} ${p2y} Q ${cx + outerRadius * Math.cos(endAngle)} ${cy + outerRadius * Math.sin(endAngle)} ${cx} ${cy} Z`;
      } else {
        // Outer petal
        d = `M ${p1x} ${p1y} Q ${cx + outerRadius * Math.cos(startAngle)} ${cy + outerRadius * Math.sin(startAngle)} ${p2x} ${p2y} Q ${cx + outerRadius * Math.cos(endAngle)} ${cy + outerRadius * Math.sin(endAngle)} ${p3x} ${p3y} A ${innerRadius} ${innerRadius} 0 0 0 ${p1x} ${p1y} Z`;
      }

      paths.push({
        id: `path-${id}-${pathIndex++}`,
        d: d
      });

      if (difficulty !== 'easy' && outerRadius > 150) {
        // Add inner diamond
        const d1x = cx + (innerRadius + (outerRadius - innerRadius)*0.2) * Math.cos(midAngle);
        const d1y = cy + (innerRadius + (outerRadius - innerRadius)*0.2) * Math.sin(midAngle);
        const d2x = cx + (innerRadius + (outerRadius - innerRadius)*0.5) * Math.cos(startAngle + angleStep*0.25);
        const d2y = cy + (innerRadius + (outerRadius - innerRadius)*0.5) * Math.sin(startAngle + angleStep*0.25);
        const d3x = cx + (innerRadius + (outerRadius - innerRadius)*0.8) * Math.cos(midAngle);
        const d3y = cy + (innerRadius + (outerRadius - innerRadius)*0.8) * Math.sin(midAngle);
        const d4x = cx + (innerRadius + (outerRadius - innerRadius)*0.5) * Math.cos(endAngle - angleStep*0.25);
        const d4y = cy + (innerRadius + (outerRadius - innerRadius)*0.5) * Math.sin(endAngle - angleStep*0.25);
        
        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${d1x} ${d1y} L ${d2x} ${d2y} L ${d3x} ${d3y} L ${d4x} ${d4y} Z`
        });
      }
    }
  }

  return { id, name, difficulty, viewBox: '0 0 1000 1000', paths };
}

function createStarMandala(id: string, name: string, difficulty: 'easy' | 'medium' | 'hard', rings: number, points: number): MandalaDefinition {
  const paths: MandalaLayer[] = [];
  const cx = 500;
  const cy = 500;
  const maxRadius = 400;
  const radiusStep = maxRadius / rings;

  let pathIndex = 0;

  for (let r = 0; r < rings; r++) {
    const innerRadius = r * radiusStep;
    const outerRadius = (r + 1) * radiusStep;
    
    const ringPoints = points * (r > 0 ? 2 : 1);
    const angleStep = (2 * Math.PI) / ringPoints;

    for (let w = 0; w < ringPoints; w++) {
      const startAngle = w * angleStep;
      const endAngle = (w + 1) * angleStep;
      const midAngle = (startAngle + endAngle) / 2;

      const p1x = cx + innerRadius * Math.cos(startAngle);
      const p1y = cy + innerRadius * Math.sin(startAngle);
      const p2x = cx + outerRadius * Math.cos(midAngle);
      const p2y = cy + outerRadius * Math.sin(midAngle);
      const p3x = cx + innerRadius * Math.cos(endAngle);
      const p3y = cy + innerRadius * Math.sin(endAngle);
      
      // inner control point for zig-zag
      const pMidInX = cx + (innerRadius * 0.7) * Math.cos(midAngle);
      const pMidInY = cy + (innerRadius * 0.7) * Math.sin(midAngle);

      let d = '';
      if (innerRadius === 0) {
        const pMidOutX = cx + (outerRadius * 0.5) * Math.cos(startAngle);
        const pMidOutY = cy + (outerRadius * 0.5) * Math.sin(startAngle);
        const pMidOut2X = cx + (outerRadius * 0.5) * Math.cos(endAngle);
        const pMidOut2Y = cy + (outerRadius * 0.5) * Math.sin(endAngle);
        
        d = `M ${cx} ${cy} L ${pMidOutX} ${pMidOutY} L ${p2x} ${p2y} L ${pMidOut2X} ${pMidOut2Y} Z`;
      } else {
        d = `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} L ${pMidInX} ${pMidInY} Z`;
      }

      paths.push({
        id: `path-${id}-${pathIndex++}`,
        d: d
      });

      if (difficulty === 'hard' && outerRadius > 100) {
        // Add a triangle inside
        const t1x = cx + (innerRadius + (outerRadius - innerRadius)*0.2) * Math.cos(midAngle);
        const t1y = cy + (innerRadius + (outerRadius - innerRadius)*0.2) * Math.sin(midAngle);
        const t2x = cx + (innerRadius + (outerRadius - innerRadius)*0.6) * Math.cos(startAngle + angleStep*0.3);
        const t2y = cy + (innerRadius + (outerRadius - innerRadius)*0.6) * Math.sin(startAngle + angleStep*0.3);
        const t3x = cx + (innerRadius + (outerRadius - innerRadius)*0.6) * Math.cos(endAngle - angleStep*0.3);
        const t3y = cy + (innerRadius + (outerRadius - innerRadius)*0.6) * Math.sin(endAngle - angleStep*0.3);

        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${t1x} ${t1y} L ${t2x} ${t2y} L ${t3x} ${t3y} Z`
        });
      }
    }
  }

  return { id, name, difficulty, viewBox: '0 0 1000 1000', paths };
}

export const mandalas: MandalaDefinition[] = [
  createGeometricMandala('m1', 'Beginner Blossom', 'easy', 3, 6),
  createGeometricMandala('m2', 'Harmonic Circles', 'medium', 5, 8),
  createGeometricMandala('m3', 'Intricate Cosmos', 'hard', 7, 12),
  createGeometricMandala('m4', 'Zen Garden', 'medium', 4, 10),
  createGeometricMandala('m5', 'Solar Flare', 'hard', 6, 16),
  createStarMandala('m6', 'Simple Star', 'easy', 2, 5),
  createFloralMandala('m7', 'Crystal Core', 'medium', 4, 8),
  createFloralMandala('m8', 'Lotus Dream', 'hard', 5, 12),
  createStarMandala('m9', 'Geometric Maze', 'hard', 6, 10),
  createGeometricMandala('m10', 'Quiet Pond', 'easy', 3, 8),
  createFloralMandala('m11', 'Fractal Pulse', 'medium', 4, 10),
  createStarMandala('m12', 'Sacred Geometry', 'hard', 7, 14),
  createFloralMandala('m13', 'Morning Dew', 'easy', 3, 6),
  createStarMandala('m14', 'Starlight', 'medium', 4, 8),
  createGeometricMandala('m15', 'Infinite Loop', 'hard', 11, 18),
  createStarMandala('m16', 'Sunburst', 'medium', 5, 14),
  createFloralMandala('m17', 'Spring Blossom', 'easy', 2, 6),
  createStarMandala('m18', 'Nova Strike', 'hard', 8, 16),
  createFloralMandala('m19', 'Rose Window', 'hard', 6, 12),
  createGeometricMandala('m20', 'Concentric Waves', 'medium', 6, 8),
];

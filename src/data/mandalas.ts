import { MandalaDefinition, MandalaLayer } from "../types";

export function createGeometricMandala(
  id: string,
  name: string,
  difficulty: "easy" | "medium" | "hard",
  rings: number,
  wedges: number,
): MandalaDefinition {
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

      let d = "";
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
        d: d,
      });

      if (difficulty === "hard" && outerRadius > 100) {
        // Add a smaller inner circle/petal in the middle of the segment
        const midAngle = (startAngle + endAngle) / 2;
        const midRadius = (innerRadius + outerRadius) / 2;
        const cpX = cx + midRadius * Math.cos(midAngle);
        const cpY = cy + midRadius * Math.sin(midAngle);
        const petalRadius = radiusStep * 0.3;

        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${cpX - petalRadius} ${cpY} A ${petalRadius} ${petalRadius} 0 1 0 ${cpX + petalRadius} ${cpY} A ${petalRadius} ${petalRadius} 0 1 0 ${cpX - petalRadius} ${cpY} Z`,
        });
      }
    }
  }

  return {
    id,
    name,
    difficulty,
    category: "geometric",
    viewBox: "0 0 1000 1000",
    paths,
  };
}

export function createFloralMandala(
  id: string,
  name: string,
  difficulty: "easy" | "medium" | "hard",
  layers: number,
  petals: number,
): MandalaDefinition {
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

      let d = "";
      if (innerRadius === 0) {
        // Center petal
        d = `M ${cx} ${cy} Q ${cx + outerRadius * Math.cos(startAngle)} ${cy + outerRadius * Math.sin(startAngle)} ${p2x} ${p2y} Q ${cx + outerRadius * Math.cos(endAngle)} ${cy + outerRadius * Math.sin(endAngle)} ${cx} ${cy} Z`;
      } else {
        // Outer petal
        d = `M ${p1x} ${p1y} Q ${cx + outerRadius * Math.cos(startAngle)} ${cy + outerRadius * Math.sin(startAngle)} ${p2x} ${p2y} Q ${cx + outerRadius * Math.cos(endAngle)} ${cy + outerRadius * Math.sin(endAngle)} ${p3x} ${p3y} A ${innerRadius} ${innerRadius} 0 0 0 ${p1x} ${p1y} Z`;
      }

      paths.push({
        id: `path-${id}-${pathIndex++}`,
        d: d,
      });

      if (difficulty !== "easy" && outerRadius > 150) {
        // Add inner diamond
        const d1x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.2) *
            Math.cos(midAngle);
        const d1y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.2) *
            Math.sin(midAngle);
        const d2x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.5) *
            Math.cos(startAngle + angleStep * 0.25);
        const d2y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.5) *
            Math.sin(startAngle + angleStep * 0.25);
        const d3x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.8) *
            Math.cos(midAngle);
        const d3y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.8) *
            Math.sin(midAngle);
        const d4x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.5) *
            Math.cos(endAngle - angleStep * 0.25);
        const d4y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.5) *
            Math.sin(endAngle - angleStep * 0.25);

        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${d1x} ${d1y} L ${d2x} ${d2y} L ${d3x} ${d3y} L ${d4x} ${d4y} Z`,
        });
      }
    }
  }

  return {
    id,
    name,
    difficulty,
    category: "floral",
    viewBox: "0 0 1000 1000",
    paths,
  };
}

export function createStarMandala(
  id: string,
  name: string,
  difficulty: "easy" | "medium" | "hard",
  rings: number,
  points: number,
): MandalaDefinition {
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
      const pMidInX = cx + innerRadius * 0.7 * Math.cos(midAngle);
      const pMidInY = cy + innerRadius * 0.7 * Math.sin(midAngle);

      let d = "";
      if (innerRadius === 0) {
        const pMidOutX = cx + outerRadius * 0.5 * Math.cos(startAngle);
        const pMidOutY = cy + outerRadius * 0.5 * Math.sin(startAngle);
        const pMidOut2X = cx + outerRadius * 0.5 * Math.cos(endAngle);
        const pMidOut2Y = cy + outerRadius * 0.5 * Math.sin(endAngle);

        d = `M ${cx} ${cy} L ${pMidOutX} ${pMidOutY} L ${p2x} ${p2y} L ${pMidOut2X} ${pMidOut2Y} Z`;
      } else {
        d = `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} L ${pMidInX} ${pMidInY} Z`;
      }

      paths.push({
        id: `path-${id}-${pathIndex++}`,
        d: d,
      });

      if (difficulty === "hard" && outerRadius > 100) {
        // Add a triangle inside
        const t1x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.2) *
            Math.cos(midAngle);
        const t1y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.2) *
            Math.sin(midAngle);
        const t2x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.6) *
            Math.cos(startAngle + angleStep * 0.3);
        const t2y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.6) *
            Math.sin(startAngle + angleStep * 0.3);
        const t3x =
          cx +
          (innerRadius + (outerRadius - innerRadius) * 0.6) *
            Math.cos(endAngle - angleStep * 0.3);
        const t3y =
          cy +
          (innerRadius + (outerRadius - innerRadius) * 0.6) *
            Math.sin(endAngle - angleStep * 0.3);

        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${t1x} ${t1y} L ${t2x} ${t2y} L ${t3x} ${t3y} Z`,
        });
      }
    }
  }

  return {
    id,
    name,
    difficulty,
    category: "star",
    viewBox: "0 0 1000 1000",
    paths,
  };
}

export function createAbstractMandala(
  id: string,
  name: string,
  difficulty: "easy" | "medium" | "hard",
  rings: number,
  waves: number,
): MandalaDefinition {
  const paths: MandalaLayer[] = [];
  const cx = 500;
  const cy = 500;
  const maxRadius = 400;
  const radiusStep = maxRadius / rings;

  let pathIndex = 0;
  for (let r = 0; r < rings; r++) {
    const innerRadius = r * radiusStep;
    const outerRadius = (r + 1) * radiusStep;
    const ringWaves = waves * (r > 0 ? 2 : 1);
    const angleStep = (2 * Math.PI) / ringWaves;

    for (let w = 0; w < ringWaves; w++) {
      const startAngle = w * angleStep;
      const endAngle = (w + 1) * angleStep;
      const midAngle = (startAngle + endAngle) / 2;

      const p1x = cx + innerRadius * Math.cos(startAngle);
      const p1y = cy + innerRadius * Math.sin(startAngle);
      const p2x = cx + outerRadius * Math.cos(startAngle);
      const p2y = cy + outerRadius * Math.sin(startAngle);
      const p3x = cx + outerRadius * Math.cos(endAngle);
      const p3y = cy + outerRadius * Math.sin(endAngle);
      const p4x = cx + innerRadius * Math.cos(endAngle);
      const p4y = cy + innerRadius * Math.sin(endAngle);

      // Curve controls
      const cp1x = cx + (innerRadius + radiusStep * 1.5) * Math.cos(midAngle);
      const cp1y = cy + (innerRadius + radiusStep * 1.5) * Math.sin(midAngle);
      const cp2x = cx + (innerRadius - radiusStep * 0.5) * Math.cos(midAngle);
      const cp2y = cy + (innerRadius - radiusStep * 0.5) * Math.sin(midAngle);

      let d = "";
      if (innerRadius === 0) {
        d = `M ${cx} ${cy} Q ${cp1x} ${cp1y} ${p3x} ${p3y} Q ${cp2x} ${cp2y} ${cx} ${cy} Z`;
      } else {
        d = `M ${p1x} ${p1y} C ${cp1x} ${cp1y} ${cp1x} ${cp1y} ${p2x} ${p2y} A ${outerRadius} ${outerRadius} 0 0 1 ${p3x} ${p3y} C ${cp2x} ${cp2y} ${cp2x} ${cp2y} ${p4x} ${p4y} A ${innerRadius} ${innerRadius} 0 0 0 ${p1x} ${p1y} Z`;
      }

      paths.push({ id: `path-${id}-${pathIndex++}`, d });
    }
  }

  return {
    id,
    name,
    difficulty,
    category: "abstract",
    viewBox: "0 0 1000 1000",
    paths,
  };
}

export function createCrystalMandala(
  id: string,
  name: string,
  difficulty: "easy" | "medium" | "hard",
  layers: number,
  facets: number,
): MandalaDefinition {
  const paths: MandalaLayer[] = [];
  const cx = 500;
  const cy = 500;
  const maxRadius = 400;
  const radiusStep = maxRadius / layers;

  let pathIndex = 0;
  for (let r = 0; r < layers; r++) {
    const innerRadius = r * radiusStep;
    const outerRadius = (r + 1) * radiusStep;
    const ringFacets = facets * (r > 0 ? (r % 2 === 0 ? 2 : 1) : 1);
    const angleStep = (2 * Math.PI) / ringFacets;

    for (let w = 0; w < ringFacets; w++) {
      const startAngle = w * angleStep;
      const endAngle = (w + 1) * angleStep;
      const midAngle = (startAngle + endAngle) / 2;

      const p1x = cx + innerRadius * Math.cos(midAngle);
      const p1y = cy + innerRadius * Math.sin(midAngle);
      const p2x = cx + outerRadius * Math.cos(startAngle);
      const p2y = cy + outerRadius * Math.sin(startAngle);
      const p3x = cx + (outerRadius + radiusStep * 0.2) * Math.cos(midAngle);
      const p3y = cy + (outerRadius + radiusStep * 0.2) * Math.sin(midAngle);
      const p4x = cx + outerRadius * Math.cos(endAngle);
      const p4y = cy + outerRadius * Math.sin(endAngle);

      let d = `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} L ${p4x} ${p4y} Z`;
      paths.push({ id: `path-${id}-${pathIndex++}`, d });

      if (difficulty !== "easy" && outerRadius > 100) {
        // inner facet reflection
        const r1x = cx + (innerRadius + radiusStep * 0.3) * Math.cos(midAngle);
        const r1y = cy + (innerRadius + radiusStep * 0.3) * Math.sin(midAngle);
        paths.push({
          id: `path-${id}-${pathIndex++}`,
          d: `M ${r1x} ${r1y} L ${p2x} ${p2y} L ${p4x} ${p4y} Z`,
        });
      }
    }
  }

  return {
    id,
    name,
    difficulty,
    category: "crystal",
    viewBox: "0 0 1000 1000",
    paths,
  };
}

export const mandalas: MandalaDefinition[] = [
  createGeometricMandala("m1", "Beginner Blossom", "easy", 3, 6),
  createAbstractMandala("m2", "Flowing River", "medium", 4, 8),
  createCrystalMandala("m3", "Ice Diamond", "hard", 5, 6),
  createGeometricMandala("m4", "Zen Garden", "medium", 4, 10),
  createAbstractMandala("m5", "Cosmic Wave", "hard", 6, 12),
  createStarMandala("m6", "Simple Star", "easy", 2, 5),
  createFloralMandala("m7", "Crystal Core", "medium", 4, 8),
  createFloralMandala("m8", "Lotus Dream", "hard", 5, 12),
  createCrystalMandala("m9", "Sapphire Shards", "hard", 6, 8),
  createGeometricMandala("m10", "Quiet Pond", "easy", 3, 8),
  createAbstractMandala("m11", "Wind Currents", "medium", 5, 10),
  createStarMandala("m12", "Sacred Geometry", "hard", 7, 14),
  createFloralMandala("m13", "Morning Dew", "easy", 3, 6),
  createCrystalMandala("m14", "Quartz Crystal", "medium", 4, 6),
  createGeometricMandala("m15", "Infinite Loop", "hard", 11, 18),
  createStarMandala("m16", "Sunburst", "medium", 5, 14),
  createAbstractMandala("m17", "Ocean Ripple", "easy", 3, 6),
  createStarMandala("m18", "Nova Strike", "hard", 8, 16),
  createFloralMandala("m19", "Rose Window", "hard", 6, 12),
  createGeometricMandala("m20", "Concentric Waves", "medium", 6, 8),
];

export function getMandalaById(id: string): MandalaDefinition | undefined {
  const found = mandalas.find((m) => m.id === id);
  if (found) return found;

  if (id.startsWith("gen-")) {
    const parts = id.split("-");
    if (parts.length >= 6) {
      const type = parts[1];
      const param1 = parseInt(parts[2], 10);
      const param2 = parseInt(parts[3], 10);
      const difficulty = parts[4] as "easy" | "medium" | "hard";
      const seedName = parts.slice(5).join("-");

      if (type === "geo")
        return createGeometricMandala(id, seedName, difficulty, param1, param2);
      if (type === "flo")
        return createFloralMandala(id, seedName, difficulty, param1, param2);
      if (type === "sta")
        return createStarMandala(id, seedName, difficulty, param1, param2);
      if (type === "abs")
        return createAbstractMandala(id, seedName, difficulty, param1, param2);
      if (type === "cry")
        return createCrystalMandala(id, seedName, difficulty, param1, param2);
    }
  }
  return undefined;
}

export function generateRandomMandala(): string {
  const types = ["geo", "flo", "sta", "abs", "cry"];
  const type = types[Math.floor(Math.random() * types.length)];
  const diffs = ["easy", "medium", "hard"];
  const diff = diffs[Math.floor(Math.random() * diffs.length)];

  let p1 = 0,
    p2 = 0;
  let name = "";
  if (type === "geo") {
    p1 = Math.floor(Math.random() * 8) + 3; // rings 3-10
    p2 = Math.floor(Math.random() * 12) + 4; // wedges 4-15
    name = "Endless Geo";
  } else if (type === "flo") {
    p1 = Math.floor(Math.random() * 5) + 2; // layers 2-6
    p2 = Math.floor(Math.random() * 10) + 4; // petals 4-13
    name = "Endless Flora";
  } else if (type === "sta") {
    p1 = Math.floor(Math.random() * 6) + 2; // rings 2-7
    p2 = Math.floor(Math.random() * 12) + 5; // points 5-16
    name = "Endless Star";
  } else if (type === "abs") {
    p1 = Math.floor(Math.random() * 5) + 2; // rings 2-6
    p2 = Math.floor(Math.random() * 8) + 3; // waves 3-10
    name = "Endless Wave";
  } else {
    p1 = Math.floor(Math.random() * 5) + 2; // layers 2-6
    p2 = Math.floor(Math.random() * 8) + 3; // facets 3-10
    name = "Endless Crystal";
  }

  const uniqueNum = Math.floor(Math.random() * 10000);
  return `gen-${type}-${p1}-${p2}-${diff}-${name}-${uniqueNum}`;
}

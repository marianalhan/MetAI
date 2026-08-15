import { StatisticalSynthesisSchema, StudyEffectPoint } from '../schemas';

/**
 * Generates an SVG string representation of a publication-ready Forest Plot.
 */
export function generateForestPlotSvg(
  synthesis: StatisticalSynthesisSchema,
  width = 900,
  height?: number
): string {
  const isRatio = ['OR', 'RR', 'HR'].includes(synthesis.effectMeasure);
  const nullValue = isRatio ? 1.0 : 0.0;
  const studies = synthesis.studyPoints;
  const rowHeight = 36;
  const headerHeight = 70;
  const footerHeight = 110;
  const calculatedHeight = height || headerHeight + studies.length * rowHeight + footerHeight;

  // Layout columns:
  // Col 1: Study Label [x: 20 to 220]
  // Col 2: Events / N (Int vs Ctrl) [x: 230 to 360]
  // Col 3: Forest Plot Graphic [x: 400 to 680]
  // Col 4: Effect Size [95% CI] [x: 700 to 800]
  // Col 5: Weight % [x: 820 to 880]

  const plotXStart = 400;
  const plotXEnd = 680;
  const plotWidth = plotXEnd - plotXStart;

  // Scale computation (log scale for ratios, linear for differences)
  let minVal = Math.min(
    nullValue,
    synthesis.pooledCiLower,
    ...studies.map(s => Math.max(0.01, s.ciLower))
  );
  let maxVal = Math.max(
    nullValue,
    synthesis.pooledCiUpper,
    ...studies.map(s => Math.min(100, s.ciUpper))
  );

  // Pad margins
  if (isRatio) {
    minVal = Math.max(0.1, minVal * 0.7);
    maxVal = Math.min(15, maxVal * 1.3);
  } else {
    minVal = minVal - Math.abs(minVal * 0.3) - 1;
    maxVal = maxVal + Math.abs(maxVal * 0.3) + 1;
  }

  const mapToX = (val: number) => {
    if (isRatio) {
      const logMin = Math.log(minVal);
      const logMax = Math.log(maxVal);
      const logVal = Math.log(Math.max(0.01, val));
      const ratio = (logVal - logMin) / (logMax - logMin);
      return plotXStart + Math.max(0, Math.min(plotWidth, ratio * plotWidth));
    } else {
      const ratio = (val - minVal) / (maxVal - minVal);
      return plotXStart + Math.max(0, Math.min(plotWidth, ratio * plotWidth));
    }
  };

  const nullX = mapToX(nullValue);
  const pooledX = mapToX(synthesis.pooledEffect);
  const pooledLowerX = mapToX(synthesis.pooledCiLower);
  const pooledUpperX = mapToX(synthesis.pooledCiUpper);

  let rowsSvg = '';

  studies.forEach((study, idx) => {
    const y = headerHeight + idx * rowHeight + 20;
    const studyX = mapToX(study.effectSize);
    const lowerX = mapToX(study.ciLower);
    const upperX = mapToX(study.ciUpper);

    // Box size proportional to weight
    const weight = synthesis.modelType === 'random' ? study.weightRandomPct : study.weightFixedPct;
    const boxSize = Math.max(6, Math.min(18, Math.sqrt(weight) * 3));

    // Data label for events or means
    let dataLabel = '';
    if (study.eventsIntervention !== undefined && study.eventsControl !== undefined) {
      dataLabel = `${study.eventsIntervention}/${study.totalIntervention} vs ${study.eventsControl}/${study.totalControl}`;
    } else if (study.meanIntervention !== undefined) {
      dataLabel = `${study.meanIntervention?.toFixed(1)} vs ${study.meanControl?.toFixed(1)}`;
    }

    const effectText = isRatio
      ? `${study.effectSize.toFixed(2)} [${study.ciLower.toFixed(2)}, ${study.ciUpper.toFixed(2)}]`
      : `${study.effectSize.toFixed(2)} [${study.ciLower.toFixed(2)}, ${study.ciUpper.toFixed(2)}]`;

    // Row alternating background
    const bgRect = idx % 2 === 1 ? `<rect x="10" y="${y - 14}" width="${width - 20}" height="${rowHeight}" fill="#f8fafc" rx="4" />` : '';

    rowsSvg += `
      ${bgRect}
      <text x="25" y="${y + 4}" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" fill="#1e293b">${escapeXml(study.studyLabel)}</text>
      <text x="240" y="${y + 4}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#64748b">${dataLabel}</text>
      
      <!-- CI Error bar -->
      <line x1="${lowerX}" y1="${y}" x2="${upperX}" y2="${y}" stroke="#334155" stroke-width="1.8" />
      <line x1="${lowerX}" y1="${y - 4}" x2="${lowerX}" y2="${y + 4}" stroke="#334155" stroke-width="1.5" />
      <line x1="${upperX}" y1="${y - 4}" x2="${upperX}" y2="${y + 4}" stroke="#334155" stroke-width="1.5" />
      
      <!-- Point estimate square -->
      <rect x="${studyX - boxSize / 2}" y="${y - boxSize / 2}" width="${boxSize}" height="${boxSize}" fill="#0284c7" stroke="#0369a1" stroke-width="1.2" rx="1.5" />
      
      <!-- Effect Size and Weight -->
      <text x="705" y="${y + 4}" font-family="system-ui, monospace" font-size="11" fill="#0f172a" font-weight="500">${effectText}</text>
      <text x="835" y="${y + 4}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569" font-weight="600">${weight.toFixed(1)}%</text>
    `;
  });

  const pooledY = headerHeight + studies.length * rowHeight + 25;
  const diamondHalfHeight = 9;

  // Diamond points: left, top, right, bottom
  const diamondPoints = `${pooledLowerX},${pooledY} ${pooledX},${pooledY - diamondHalfHeight} ${pooledUpperX},${pooledY} ${pooledX},${pooledY + diamondHalfHeight}`;

  const pooledEffectText = `${synthesis.pooledEffect.toFixed(2)} [${synthesis.pooledCiLower.toFixed(2)}, ${synthesis.pooledCiUpper.toFixed(2)}]`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${calculatedHeight}" width="100%" height="100%" style="background-color: #ffffff; border-radius: 8px;">
  <!-- Header -->
  <rect x="0" y="0" width="${width}" height="${headerHeight - 10}" fill="#f1f5f9" rx="6" />
  <text x="25" y="28" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#0f172a">Estudo / Ano</text>
  <text x="240" y="28" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#0f172a">Eventos / N</text>
  <text x="${plotXStart + plotWidth / 2}" y="22" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#0f172a">${synthesis.outcomeName || 'Desfecho Primário'} (${synthesis.effectMeasure})</text>
  
  <text x="${plotXStart + 20}" y="42" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="600" fill="#16a34a">← Favorece Intervenção</text>
  <text x="${plotXEnd - 20}" y="42" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="600" fill="#dc2626">Favorece Controle →</text>
  
  <text x="705" y="28" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#0f172a">${synthesis.effectMeasure} [IC 95%]</text>
  <text x="835" y="28" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#0f172a">Peso</text>
  
  <!-- Line of No Effect (Vertical) -->
  <line x1="${nullX}" y1="${headerHeight - 15}" x2="${nullX}" y2="${pooledY + 20}" stroke="#94a3b8" stroke-dasharray="4,4" stroke-width="1.5" />
  
  <!-- Study Rows -->
  ${rowsSvg}
  
  <!-- Divider -->
  <line x1="20" y1="${pooledY - 14}" x2="${width - 20}" y2="${pooledY - 14}" stroke="#cbd5e1" stroke-width="1.5" />
  
  <!-- Summary Diamond -->
  <text x="25" y="${pooledY + 4}" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0f172a">Modelo de ${synthesis.modelType === 'random' ? 'Efeitos Aleatórios (REML)' : 'Efeitos Fixos (MH)'}</text>
  <polygon points="${diamondPoints}" fill="#0ea5e9" stroke="#0284c7" stroke-width="2" />
  <text x="705" y="${pooledY + 4}" font-family="system-ui, monospace" font-size="12" font-weight="700" fill="#0369a1">${pooledEffectText}</text>
  <text x="835" y="${pooledY + 4}" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#0f172a">100.0%</text>
  
  <!-- Footer Statistics -->
  <rect x="20" y="${pooledY + 24}" width="${width - 40}" height="45" fill="#f8fafc" stroke="#e2e8f0" rx="6" />
  <text x="35" y="${pooledY + 44}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">
    <tspan font-weight="bold">Heterogeneidade:</tspan> Q = ${synthesis.heterogeneity.cochranQ.toFixed(2)} (gl = ${synthesis.heterogeneity.df}, p = ${synthesis.heterogeneity.pValHeterogeneity.toFixed(3)}); I² = <tspan font-weight="bold" fill="#0f172a">${synthesis.heterogeneity.iSquaredPct}%</tspan>; τ² = ${synthesis.heterogeneity.tauSquared}
  </text>
  <text x="35" y="${pooledY + 59}" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="#475569">
    <tspan font-weight="bold">Efeito Global:</tspan> Z = ${synthesis.zValue.toFixed(2)} (p = <tspan font-weight="bold" fill="${synthesis.pValue < 0.05 ? '#0284c7' : '#64748b'}">${synthesis.pValue < 0.001 ? '< 0.001' : synthesis.pValue.toFixed(3)}</tspan>) | Diretrizes PRISMA 2020
  </text>
</svg>`;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

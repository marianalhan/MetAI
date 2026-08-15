import { ExtractionRoBSchema, StatisticalSynthesisSchema, SubgroupSynthesis } from '../schemas';
import { calculateMetaAnalysis, CalculationOptions } from '../r-engine/statCalculator';
import { generateAuditRScript, generateAuditRmd } from '../r-engine/rScriptGenerator';

export async function executeStatisticalAgent(
  extractionRoB: ExtractionRoBSchema,
  customOptions?: Partial<CalculationOptions>
): Promise<StatisticalSynthesisSchema> {
  const options: CalculationOptions = {
    effectMeasure: customOptions?.effectMeasure || (extractionRoB.dataType === 'dichotomous' ? 'OR' : 'MD'),
    modelType: customOptions?.modelType || 'random',
    method: customOptions?.method || 'DerSimonian-Laird'
  };

  const topicTitle = extractionRoB.primaryOutcomeName || 'Síntese Quantitativa Meta-Analítica';
  const calcResult = calculateMetaAnalysis(extractionRoB.studies, options);

  const generatedRScript = generateAuditRScript(topicTitle, extractionRoB.studies, options, calcResult);
  const generatedRmdScript = generateAuditRmd(topicTitle, extractionRoB.studies, options, calcResult);

  // Subgroup breakdown
  const subgroupsMap = new Map<string, typeof extractionRoB.studies>();
  extractionRoB.studies.forEach(s => {
    const grp = s.subgroup || 'Geral';
    if (!subgroupsMap.has(grp)) subgroupsMap.set(grp, []);
    subgroupsMap.get(grp)!.push(s);
  });

  const subgroups: SubgroupSynthesis[] = [];
  subgroupsMap.forEach((studies, name) => {
    if (studies.length >= 2) {
      const subCalc = calculateMetaAnalysis(studies, options);
      subgroups.push({
        subgroupName: name,
        studyCount: studies.length,
        pooledEffect: subCalc.pooledEffect,
        ciLower: subCalc.pooledCiLower,
        ciUpper: subCalc.pooledCiUpper,
        iSquaredPct: subCalc.heterogeneity.iSquaredPct
      });
    }
  });

  return {
    timestamp: new Date().toISOString(),
    outcomeName: extractionRoB.primaryOutcomeName,
    effectMeasure: options.effectMeasure,
    modelType: options.modelType,
    method: options.modelType === 'random' ? 'DerSimonian-Laird' : 'Mantel-Haenszel',
    pooledEffect: calcResult.pooledEffect,
    pooledCiLower: calcResult.pooledCiLower,
    pooledCiUpper: calcResult.pooledCiUpper,
    zValue: calcResult.zValue,
    pValue: calcResult.pValue,
    studyPoints: calcResult.studyPoints,
    heterogeneity: calcResult.heterogeneity,
    publicationBias: calcResult.publicationBias,
    subgroups: subgroups.length > 0 ? subgroups : undefined,
    generatedRScript,
    generatedRmdScript,
    version: '1.0.0'
  };
}

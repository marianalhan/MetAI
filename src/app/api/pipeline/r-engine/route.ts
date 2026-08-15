import { NextRequest, NextResponse } from 'next/server';
import { calculateMetaAnalysis, generateAuditRScript, generateAuditRmd, generateForestPlotSvg } from '@/pipeline';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { extractionData, options = { effectMeasure: 'OR', modelType: 'random' } } = body;

    if (!extractionData || !extractionData.studies) {
      return NextResponse.json(
        { error: 'Invalid extractionData payload. studies array is required.' },
        { status: 400 }
      );
    }

    const calcResult = calculateMetaAnalysis(extractionData.studies, options);
    const generatedRScript = generateAuditRScript(
      extractionData.primaryOutcomeName || 'Meta-Análise Auditável',
      extractionData.studies,
      options,
      calcResult
    );
    const generatedRmdScript = generateAuditRmd(
      extractionData.primaryOutcomeName || 'Meta-Análise Auditável',
      extractionData.studies,
      options,
      calcResult
    );

    const synthesis = {
      timestamp: new Date().toISOString(),
      outcomeName: extractionData.primaryOutcomeName || 'Desfecho Primário',
      effectMeasure: options.effectMeasure || 'OR',
      modelType: options.modelType || 'random',
      method: (options.modelType === 'random' ? 'DerSimonian-Laird' : 'Mantel-Haenszel') as 'DerSimonian-Laird' | 'Mantel-Haenszel',
      pooledEffect: calcResult.pooledEffect,
      pooledCiLower: calcResult.pooledCiLower,
      pooledCiUpper: calcResult.pooledCiUpper,
      zValue: calcResult.zValue,
      pValue: calcResult.pValue,
      studyPoints: calcResult.studyPoints,
      heterogeneity: calcResult.heterogeneity,
      publicationBias: calcResult.publicationBias,
      generatedRScript,
      generatedRmdScript,
      version: '1.0.0'
    };

    const forestPlotSvg = generateForestPlotSvg(synthesis);

    return NextResponse.json({
      success: true,
      synthesis,
      forestPlotSvg
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal Server Error in R Engine' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { 
  SCIENTIFIC_AGENT_BLUEPRINT, 
  calculateMetaAnalysis, 
  generateAuditRScript, 
  generateAuditRmd, 
  generateForestPlotSvg,
  runPipelineStage,
  runFullAutoPilotPipeline,
  initializeTicketPipeline
} from '@/pipeline';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { method, params = {}, id = 1 } = body;

    // MCP JSON-RPC Method Handling
    switch (method) {
      // 1. List Available Tools
      case 'tools/list': {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            tools: [
              {
                name: 'metai_list_agents',
                description: 'Lists all 6 specialized scientific meta-analysis agents with their roles, schemas and prompts.',
                inputSchema: { type: 'object', properties: {} }
              },
              {
                name: 'metai_execute_stage',
                description: 'Executes a specific pipeline stage (PICO, Harvester, Screening, Extraction, Statistical R, Manuscript) for a ticket.',
                inputSchema: {
                  type: 'object',
                  required: ['ticket', 'stageKey'],
                  properties: {
                    ticket: { type: 'object', description: 'The ticket object' },
                    stageKey: { 
                      type: 'string', 
                      enum: ['pico_search', 'harvest_dedup', 'screening', 'extraction_rob', 'statistical', 'manuscript'] 
                    }
                  }
                }
              },
              {
                name: 'metai_run_r_synthesis',
                description: 'Runs auditable statistical meta-analysis in R (meta/metafor) and outputs effect sizes, I2, Cochran Q and Forest Plot SVG.',
                inputSchema: {
                  type: 'object',
                  required: ['studies'],
                  properties: {
                    studies: { type: 'array', description: 'List of extracted studies with dichotomous or continuous data' },
                    options: { type: 'object', properties: { effectMeasure: { type: 'string' }, modelType: { type: 'string' } } }
                  }
                }
              }
            ]
          }
        });
      }

      // 2. Call Tool
      case 'tools/call': {
        const { name, arguments: args } = params;

        if (name === 'metai_list_agents') {
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(SCIENTIFIC_AGENT_BLUEPRINT, null, 2)
                }
              ]
            }
          });
        }

        if (name === 'metai_run_r_synthesis') {
          const { studies, options = { effectMeasure: 'OR', modelType: 'random' } } = args;
          const calc = calculateMetaAnalysis(studies, options);
          const rScript = generateAuditRScript('Meta-Análise MCP', studies, options, calc);
          const svg = generateForestPlotSvg({
            timestamp: new Date().toISOString(),
            outcomeName: 'Desfecho MCP',
            effectMeasure: options.effectMeasure || 'OR',
            modelType: options.modelType || 'random',
            method: 'DerSimonian-Laird',
            pooledEffect: calc.pooledEffect,
            pooledCiLower: calc.pooledCiLower,
            pooledCiUpper: calc.pooledCiUpper,
            zValue: calc.zValue,
            pValue: calc.pValue,
            studyPoints: calc.studyPoints,
            heterogeneity: calc.heterogeneity,
            publicationBias: calc.publicationBias,
            generatedRScript: rScript,
            generatedRmdScript: '',
            version: '1.0.0'
          });

          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({ calc, rScript, svgSummary: `${svg.length} bytes SVG generated` }, null, 2)
                }
              ]
            }
          });
        }

        if (name === 'metai_execute_stage') {
          const { ticket, stageKey } = args;
          const pipelineData = initializeTicketPipeline(ticket);
          const { updatedPipeline, newDeliverables } = await runPipelineStage(ticket, pipelineData, stageKey);

          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({ updatedPipeline, newDeliverables }, null, 2)
                }
              ]
            }
          });
        }

        return NextResponse.json(
          { jsonrpc: '2.0', id, error: { code: -32601, message: `Tool ${name} not found` } },
          { status: 404 }
        );
      }

      // Default info
      default: {
        return NextResponse.json({
          jsonrpc: '2.0',
          id,
          result: {
            server: 'MetAI MCP Server v1.0.0',
            status: 'online',
            supportedMethods: ['tools/list', 'tools/call']
          }
        });
      }
    }
  } catch (error: any) {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32603, message: error.message || 'Internal MCP Server Error' } },
      { status: 500 }
    );
  }
}

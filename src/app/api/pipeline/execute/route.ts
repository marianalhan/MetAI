import { NextRequest, NextResponse } from 'next/server';
import { runPipelineStage, runFullAutoPilotPipeline, initializeTicketPipeline } from '@/pipeline';
import { Ticket } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ticket, stage, autoPilot = false, currentPipelineData } = body;

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket payload is required.' }, { status: 400 });
    }

    const pipelineData = currentPipelineData || initializeTicketPipeline(ticket as Ticket);

    if (autoPilot) {
      const { updatedPipeline, newDeliverables } = await runFullAutoPilotPipeline(ticket as Ticket, pipelineData);
      return NextResponse.json({
        success: true,
        mode: 'autopilot',
        updatedPipeline,
        newDeliverables
      });
    } else {
      if (!stage) {
        return NextResponse.json({ error: 'Stage parameter is required when autoPilot is false.' }, { status: 400 });
      }
      const { updatedPipeline, newDeliverables } = await runPipelineStage(ticket as Ticket, pipelineData, stage);
      return NextResponse.json({
        success: true,
        mode: 'single_stage',
        stageExecuted: stage,
        updatedPipeline,
        newDeliverables
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error executing agent pipeline stage' },
      { status: 500 }
    );
  }
}

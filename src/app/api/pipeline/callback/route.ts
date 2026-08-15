import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    console.log('[MetAI Callback Webhook Received]:', payload);

    return NextResponse.json({
      received: true,
      timestamp: new Date().toISOString(),
      ticketId: payload.ticketId,
      status: 'acknowledged'
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to process webhook callback' },
      { status: 500 }
    );
  }
}

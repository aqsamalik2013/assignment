import { NextResponse } from 'next/server';
import { analyzeRequest } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { details } = body;

    if (!details) {
      return NextResponse.json(
        { error: 'Request details are required' },
        { status: 400 }
      );
    }

    const analysis = await analyzeRequest(details);
    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error('Error in analyze-request:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
/**
 * Standalone API route for calculating concrete project costs
 * This bypasses PayloadCMS and directly uses the calculation logic
 */

import { NextRequest, NextResponse } from 'next/server';
import { calculateCost } from '@/collections/DefaultValues';

export async function POST(request: NextRequest) {
  try {
    // Parse the incoming form data
    const data = await request.json();

    // Validate that we have the required data
    if (!data.shapes || !Array.isArray(data.shapes) || data.shapes.length === 0) {
      return NextResponse.json(
        { error: 'Invalid or missing shapes data' },
        { status: 400 }
      );
    }

    // Calculate the total cost using the existing logic
    const totalCost = await calculateCost(data);

    // Return the response in the format expected by the frontend
    return NextResponse.json({
      doc: {
        ...data,
        totalCost,
      },
    });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      {
        error: 'Failed to calculate costs',
        message: error.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}

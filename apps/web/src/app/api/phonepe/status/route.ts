import { NextRequest, NextResponse } from 'next/server';
import { getPhonePeAccessToken, getPhonePeUrls } from '@/lib/phonepe';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const merchantOrderId = new URL(req.url).searchParams.get('merchantOrderId');
    if (!merchantOrderId) {
      return NextResponse.json({ success: false, message: 'merchantOrderId is required' }, { status: 400 });
    }

    const accessToken = await getPhonePeAccessToken();
    const { pgBaseUrl } = getPhonePeUrls();

    const res = await fetch(`${pgBaseUrl}/checkout/v2/order/${encodeURIComponent(merchantOrderId)}/status?details=false`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `O-Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('[PhonePe Status Error]', data);
      return NextResponse.json(
        { success: false, state: 'FAILED', message: data.message || 'Failed to verify PhonePe payment' },
        { status: res.status || 500 }
      );
    }

    const isCompleted = data.state === 'COMPLETED';
    const transactionId = data.paymentDetails?.[0]?.transactionId || data.orderId || merchantOrderId;

    return NextResponse.json({
      success: isCompleted,
      state: data.state,
      orderId: data.orderId,
      merchantOrderId,
      transactionId,
      amount: data.amount,
    });
  } catch (error: any) {
    console.error('[GET /api/phonepe/status]', error);
    return NextResponse.json({ success: false, message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

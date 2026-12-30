import { NextRequest, NextResponse } from 'next/server';
import { getPhonePeAccessToken, getPhonePeUrls } from '@/lib/phonepe';

export async function POST(req: NextRequest) {
  try {
    const { amount, merchantOrderId, redirectUrl } = await req.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ message: 'Invalid amount' }, { status: 400 });
    }
    if (!merchantOrderId || !redirectUrl) {
      return NextResponse.json({ message: 'merchantOrderId and redirectUrl are required' }, { status: 400 });
    }

    const accessToken = await getPhonePeAccessToken();
    const { pgBaseUrl } = getPhonePeUrls();
    const amountInPaise = Math.round(Number(amount) * 100);

    const res = await fetch(`${pgBaseUrl}/checkout/v2/pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `O-Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        merchantOrderId,
        amount: amountInPaise,
        expireAfter: 1200,
        paymentFlow: {
          type: 'PG_CHECKOUT',
          message: 'Dr. Well Care Orthopaedic & Wellness Mattress Order',
          merchantUrls: {
            redirectUrl,
          },
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.redirectUrl) {
      console.error('[PhonePe Create Payment Error]', data);
      return NextResponse.json(
        { message: data.message || 'Failed to initiate PhonePe payment' },
        { status: res.status || 500 }
      );
    }

    return NextResponse.json({
      orderId: data.orderId,
      merchantOrderId,
      state: data.state,
      redirectUrl: data.redirectUrl,
    });
  } catch (error: any) {
    console.error('[POST /api/phonepe/create-payment]', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

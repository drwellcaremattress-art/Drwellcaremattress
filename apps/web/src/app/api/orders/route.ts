import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { connectDB } from '@/lib/db';
import { Order } from '@/lib/models/Order';

const SECRET = process.env.NEXTAUTH_SECRET || process.env.SECRET || 'fallback-secret';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // getToken reads the JWT cookie directly — works reliably in all Route Handler environments
    const token = await getToken({ req, secret: SECRET });

    if (!token?.email) {
      return NextResponse.json({ message: 'Not authorized' }, { status: 401 });
    }

    await connectDB();

    const email = (token.email || '').trim();
    const emailRegex = new RegExp(`^${email}$`, 'i');

    const orClauses: any[] = [
      { userEmail: emailRegex },
      { 'shippingAddress.email': emailRegex },
      { customerEmail: emailRegex },
    ];

    if (token.id) orClauses.push({ userId: token.id });
    if (token.sub) orClauses.push({ userId: token.sub });

    const orders = await Order.find({ $or: orClauses }).sort({ createdAt: -1 });

    return NextResponse.json(orders);
  } catch (error: any) {
    console.error('[GET /api/orders]', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: SECRET });

    if (!token?.email) {
      return NextResponse.json({ message: 'Not authorized' }, { status: 401 });
    }

    await connectDB();

    const {
      orderNumber,
      orderItems,
      customerName,
      customerPhone,
      shippingAddress,
      billingAddress,
      paymentGateway,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    } = await req.json();

    if (!orderItems || orderItems.length === 0) {
      return NextResponse.json({ message: 'No order items' }, { status: 400 });
    }

    const order = new Order({
      orderNumber: orderNumber || `ORD-${Date.now()}`,
      userEmail: token.email,
      customerName,
      customerPhone,
      items: orderItems,
      shippingAddress,
      billingAddress,
      paymentGateway: paymentGateway || paymentMethod || 'phonepe',
      paymentMethod: paymentMethod || 'phonepe',
      paymentStatus: paymentMethod === 'cod' ? 'cod' : 'paid',
      subtotal: itemsPrice,
      tax: taxPrice,
      shipping: shippingPrice,
      total: totalPrice,
    });

    const createdOrder = await order.save();
    const orderData = createdOrder.toObject ? createdOrder.toObject() : createdOrder;
    return NextResponse.json({
      ...orderData,
      total: orderData.total,
      totalPrice: orderData.total,
    }, { status: 201 });
  } catch (error: any) {
    console.error('[POST /api/orders]', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

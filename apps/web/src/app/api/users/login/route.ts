import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const user = await authenticateUser(email, password);

    if (user) {
      return NextResponse.json(user);
    }
    return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

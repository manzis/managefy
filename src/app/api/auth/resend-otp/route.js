import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { sendMail } from '../../../../lib/mail';
export async function POST(req) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await prisma.users.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.email_verified_at) {
      return NextResponse.json({ error: 'Email is already verified' }, { status: 400 });
    }

    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins expiry

    await prisma.users.update({
      where: { id: user.id },
      data: {
        otp_code: otpCode,
        otp_expires_at: otpExpiresAt,
      },
    });

    // Send OTP via email
    await sendMail({
      to: email,
      subject: 'Managefy - Your Verification Code',
      text: `Your new verification code is: ${otpCode}`,
      html: `<b>Your new verification code is: ${otpCode}</b><br/>It will expire in 10 minutes.`,
    });

    return NextResponse.json({ message: 'OTP resent successfully.' }, { status: 200 });
  } catch (error) {
    console.error('OTP Resend error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
}

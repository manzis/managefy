import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import bcrypt from 'bcryptjs';
import { sendMail } from '../../../../lib/mail';
export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password, accountType, teamSize, companyName, plan, companyType } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      if (existingUser.email_verified_at) {
        return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 4 digit OTP
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins expiry

    let companyId = null;

    // Create Company if corporate account
    if (accountType === 'Corporate Account' && companyName) {
      const company = await prisma.companies.create({
        data: {
          name: companyName,
          team_size: teamSize || null,
          plan: plan || null,
          type: companyType || null,
        },
      });
      companyId = company.id;
    }

    if (existingUser) {
      // User is unverified, update them instead of deleting to avoid foreign key constraint errors
      await prisma.users.update({
        where: { id: existingUser.id },
        data: {
          password: hashedPassword,
          name: email.split('@')[0],
          company_id: companyId,
          otp_code: otpCode,
          otp_expires_at: otpExpiresAt,
          role: 'admin',
        },
      });
      // Optionally cleanup old orphaned company
      if (existingUser.company_id && existingUser.company_id !== companyId) {
        await prisma.companies.delete({ where: { id: existingUser.company_id } }).catch(() => {});
      }
    } else {
      // Create User
      await prisma.users.create({
        data: {
          email,
          password: hashedPassword,
          name: email.split('@')[0],
          company_id: companyId,
          otp_code: otpCode,
          otp_expires_at: otpExpiresAt,
          role: 'admin',
        },
      });
    }

    // Send OTP via email
    await sendMail({
      to: email,
      subject: 'Managefy - Your Verification Code',
      text: `Your verification code is: ${otpCode}`,
      html: `<b>Your verification code is: ${otpCode}</b><br/>It will expire in 10 minutes.`,
    });

    return NextResponse.json({ message: 'Signup successful, OTP sent.' }, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
}

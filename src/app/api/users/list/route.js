import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma'; // Correct path to prisma
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);
        
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const companyId = session.user.company_id || null;

        // Fetch all users in the same company
        const users = await prisma.users.findMany({
            where: {
                company_id: companyId
            },
            select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                role: true,
                companies: {
                    select: { name: true }
                },
                positions: {
                    select: { name: true }
                }
            }
        });

        // Map to format expected by frontend
        const contacts = users.map(user => {
            const companyName = user.companies?.name;
            const positionName = user.positions?.name;
            
            let displayName = user.name || user.email.split('@')[0];
            if (user.role === 'admin' && !positionName && companyName) {
                displayName = companyName;
            }

            return {
                id: user.id,
                name: displayName,
                email: user.email,
                avatar: user.avatar?.startsWith('http') ? user.avatar : `/${user.avatar || 'avatar/default-avatar.png'}`
            };
        });

        return NextResponse.json({ contacts });
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

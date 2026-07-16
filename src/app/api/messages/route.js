import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const folder = searchParams.get('folder') || 'inbox'; // inbox, sent, trash, archive

        const userId = session.user.id;

        // Determine where clause based on folder and role (sender vs receiver)
        let whereClause = {};

        if (folder === 'inbox') {
            whereClause = { receiver_id: userId, receiver_folder: 'inbox' };
        } else if (folder === 'sent') {
            whereClause = { sender_id: userId, sender_folder: 'sent' };
        } else if (folder === 'trash') {
            // Trash contains messages sent to trash by either the sender (if they sent it) or the receiver (if they received it)
            whereClause = {
                OR: [
                    { receiver_id: userId, receiver_folder: 'trash' },
                    { sender_id: userId, sender_folder: 'trash' }
                ]
            };
        } else if (folder === 'draft' || folder === 'spam' || folder === 'archive') {
            // Basic handling for other folders if needed later. Map to archive for now.
            whereClause = { receiver_id: userId, receiver_folder: folder };
        }

        const rawMessages = await prisma.messages.findMany({
            where: whereClause,
            include: {
                sender: { select: { id: true, name: true, email: true, avatar: true } },
                receiver: { select: { id: true, name: true, email: true, avatar: true } },
            },
            orderBy: { created_at: 'desc' }
        });

        // Format for frontend
        const messages = rawMessages.map(msg => {
            // If we are looking at sent items, we want to show the receiver's name in the list, otherwise sender's
            const displayUser = folder === 'sent' ? msg.receiver : msg.sender;
            
            return {
                id: msg.id,
                sender: displayUser.name || displayUser.email.split('@')[0],
                senderEmail: displayUser.email,
                avatar: displayUser.avatar?.startsWith('http') ? displayUser.avatar : `/${displayUser.avatar || 'avatar/default-avatar.png'}`,
                subject: msg.subject || '(No Subject)',
                snippet: msg.body.substring(0, 50) + (msg.body.length > 50 ? '...' : ''),
                time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                date: new Date(msg.created_at).toLocaleDateString(),
                content: msg.body,
                is_read: msg.is_read
            };
        });

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { toEmail, subject, body } = await request.json();

        if (!toEmail || !body) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Find receiver user ID
        const receiver = await prisma.users.findUnique({
            where: { email: toEmail }
        });

        if (!receiver) {
            return NextResponse.json({ error: 'Receiver not found' }, { status: 404 });
        }

        const newMessage = await prisma.messages.create({
            data: {
                sender_id: session.user.id,
                receiver_id: receiver.id,
                subject: subject,
                body: body,
                sender_folder: 'sent',
                receiver_folder: 'inbox',
                is_read: false
            }
        });

        return NextResponse.json({ success: true, message: newMessage });
    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

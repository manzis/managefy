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

        const userId = parseInt(session.user.id);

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
                attachments: msg.attachments ? JSON.parse(msg.attachments) : [],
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

        const formData = await request.formData();
        const toEmail = formData.get('toEmail');
        const subject = formData.get('subject');
        const body = formData.get('body');
        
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

        // Handle file uploads
        const files = formData.getAll('files');
        const attachments = [];
        
        if (files && files.length > 0) {
            const fs = await import('fs/promises');
            const path = await import('path');
            const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'chat');
            
            // Ensure directory exists
            await fs.mkdir(uploadDir, { recursive: true });
            
            for (const file of files) {
                if (file instanceof File) {
                    const bytes = await file.arrayBuffer();
                    const buffer = Buffer.from(bytes);
                    
                    // Generate unique filename
                    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
                    const fileName = `${uniqueSuffix}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
                    const filePath = path.join(uploadDir, fileName);
                    
                    await fs.writeFile(filePath, buffer);
                    
                    attachments.push({
                        name: file.name,
                        url: `/uploads/chat/${fileName}`,
                        type: file.type,
                        size: file.size
                    });
                }
            }
        }

        const newMessage = await prisma.messages.create({
            data: {
                sender_id: parseInt(session.user.id),
                receiver_id: receiver.id,
                subject: subject,
                body: body,
                attachments: attachments.length > 0 ? JSON.stringify(attachments) : null,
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

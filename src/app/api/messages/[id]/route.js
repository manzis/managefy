import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function PATCH(request, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const messageId = parseInt(params.id);
        if (isNaN(messageId)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

        const { action } = await request.json(); // action can be 'trash', 'read'

        const userId = parseInt(session.user.id);

        // First check if user is sender or receiver
        const message = await prisma.messages.findUnique({
            where: { id: messageId }
        });

        if (!message) return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        if (message.sender_id !== userId && message.receiver_id !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        let updateData = {};

        if (action === 'trash') {
            if (message.sender_id === userId) {
                updateData.sender_folder = 'trash';
            }
            if (message.receiver_id === userId) {
                updateData.receiver_folder = 'trash';
            }
        } else if (action === 'read') {
            if (message.receiver_id === userId) {
                updateData.is_read = true;
            }
        }

        const updatedMessage = await prisma.messages.update({
            where: { id: messageId },
            data: updateData
        });

        return NextResponse.json({ success: true, message: updatedMessage });
    } catch (error) {
        console.error('Error updating message:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const messageId = parseInt(params.id);
        if (isNaN(messageId)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

        const userId = parseInt(session.user.id);

        const message = await prisma.messages.findUnique({
            where: { id: messageId }
        });

        if (!message) return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        if (message.sender_id !== userId && message.receiver_id !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await prisma.messages.delete({
            where: { id: messageId }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting message:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

import { connectToDatabase } from '../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { createNotification } from '../../../../util/notificationHelper';
import fs from 'fs/promises';
import path from 'path';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response('Unauthorized', { status: 401 });
    }

    const formData = await req.formData();
    const message = formData.get('message') || '';
    const taskId = formData.get('taskId');
    const file = formData.get('file');

    if ((!message && !file) || !taskId) {
      return new Response('Missing data', { status: 400 });
    }

    const userId = session.user.id;
    const pool = await connectToDatabase();

    let attachmentUrl = null;
    let attachmentName = null;
    let attachmentSize = null;
    let attachmentType = null;

    if (file && file.size > 0) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'comments');
      await fs.mkdir(uploadDir, { recursive: true });
      
      const safeFilename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = path.join(uploadDir, safeFilename);
      await fs.writeFile(filePath, buffer);
      
      attachmentUrl = `/uploads/comments/${safeFilename}`;
      attachmentName = file.name;
      attachmentSize = file.size;
      attachmentType = file.type;
    }

    await pool.query(
      `INSERT INTO task_comments (task_id, user_id, message, attachment_url, attachment_name, attachment_size, attachment_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [taskId, userId, message, attachmentUrl, attachmentName, attachmentSize, attachmentType]
    );

    // Extract @mentions from the message (matches @username without spaces)
    const mentionRegex = /@([a-zA-Z0-9_]+)/g;
    const matches = [...message.matchAll(mentionRegex)];
    const mentionedNames = matches.map(m => m[1].toLowerCase());

    if (mentionedNames.length > 0) {
      const companyId = session.user.company_id;
      const [users] = await pool.query(
        `SELECT u.id, u.name, u.role, p.name AS position, c.name AS company_name 
         FROM users u 
         LEFT JOIN positions p ON u.position_id = p.id 
         LEFT JOIN companies c ON u.company_id = c.id 
         WHERE u.company_id = ?`,
        [companyId]
      );
      
      const matchedUsers = users.filter(u => {
        const displayName = (u.role === 'admin' && !u.position && u.company_name) 
          ? u.company_name 
          : (u.name || '');
          
        if (!displayName) return false;
        
        const noSpaceName = displayName.replace(/\s+/g, '').toLowerCase();
        const firstName = displayName.split(' ')[0].toLowerCase();
        
        return mentionedNames.includes(noSpaceName) || mentionedNames.includes(firstName);
      });

      if (matchedUsers.length > 0) {
        const [tasks] = await pool.query('SELECT name FROM tasks WHERE id = ?', [taskId]);
        const taskName = tasks[0]?.name || 'a task';

        for (const u of matchedUsers) {
          if (u.id === userId) continue; 
          await createNotification({
            task_id: taskId,
            company_id: companyId,
            actor_id: userId,
            type: 'mention',
            title: 'You were mentioned',
            content: `mentioned you in task: ${taskName}`,
            image_url: null,
            recipient_ids: [u.id]
          });
        }
      }
    }

    return new Response('Comment added successfully', { status: 201 });
  } catch (err) {
    console.error('Error saving comment:', err);
    return new Response('Server error', { status: 500 });
  }
}

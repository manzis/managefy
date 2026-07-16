import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { connectToDatabase } from '../../../../util/db';
import { createNotification } from '../../../util/notificationHelper';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id, 10);
    const pool = await connectToDatabase();

    // Fetch notifications where the user is a recipient
    const [notifications] = await pool.query(`
      SELECT 
        n.id, n.type, n.title, n.content, n.created_at, n.task_id, n.image_url,
        nr.is_read,
        u.name as actor_name, u.avatar as actor_avatar, u.role as actor_role, c.name as actor_company,
        t.project_id as project_id,
        s.label as space_name
      FROM notifications n
      JOIN notification_recipients nr ON nr.notification_id = n.id
      LEFT JOIN users u ON n.actor_id = u.id
      LEFT JOIN companies c ON u.company_id = c.id
      LEFT JOIN tasks t ON n.task_id = t.id
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN spaces s ON p.space_id = s.id
      WHERE nr.user_id = ?
      ORDER BY n.created_at DESC
      LIMIT 50
    `, [userId]);

    // Format the response
    const formatted = notifications.map(n => {
      const actorName = (n.actor_role === 'admin' && n.actor_company) ? n.actor_company : n.actor_name;
      const actorAvatar = (n.actor_role === 'admin' && n.actor_company) ? 'avatar/default-avatar.png' : n.actor_avatar;
      
      return {
        id: n.id,
        type: n.type,
        title: n.title,
        content: n.content,
        image_url: n.image_url,
        created_at: n.created_at,
        actor: { 
          name: actorName, 
          avatar: actorAvatar 
        },
        task_id: n.task_id,
        project_id: n.project_id,
        space_name: n.space_name,
        is_read: !!n.is_read
      };
    });

    return NextResponse.json(formatted, { status: 200 });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const actorId = parseInt(session.user.id, 10);
    const companyId = session.user.company_id ? parseInt(session.user.company_id, 10) : null;
    
    // Parse FormData
    const formData = await req.formData();
    const title = formData.get('title');
    const content = formData.get('content');
    const type = formData.get('type') || 'notice';
    const imageFile = formData.get('image');

    if (!title && !content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    let image_url = null;
    if (imageFile && typeof imageFile === 'object' && imageFile.name) {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const fs = (await import('fs')).default;
      const path = (await import('path')).default;
      
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'notifications');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      const ext = path.extname(imageFile.name) || '.jpg';
      const filename = `notice_${Date.now()}_${Math.random().toString(36).substring(7)}${ext}`;
      const filePath = path.join(uploadDir, filename);
      
      fs.writeFileSync(filePath, buffer);
      image_url = `/uploads/notifications/${filename}`;
    }

    const notification = await createNotification({
      type,
      title,
      content,
      image_url,
      company_id: companyId,
      actor_id: actorId
    });

    return NextResponse.json({ success: true, notification }, { status: 201 });
  } catch (error) {
    console.error('Error posting notice:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

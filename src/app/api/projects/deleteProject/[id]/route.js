import { prisma } from '../../../../../lib/prisma';
import { connectToDatabase } from '../../../../../../util/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import bcrypt from 'bcryptjs';

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id || session.user.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { id } = await params;
    const projectId = parseInt(id, 10);
    const companyId = session.user.company_id || null;
    
    let password;
    try {
      const body = await req.json();
      password = body.password;
    } catch(e) {
      return new Response(JSON.stringify({ error: 'Password required' }), { status: 400 });
    }

    if (!password) {
      return new Response(JSON.stringify({ error: 'Password is required to delete project' }), { status: 400 });
    }

    // Verify password
    const user = await prisma.users.findUnique({
      where: { id: session.user.id }
    });
    
    if (!user) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Invalid password. Deletion cancelled.' }), { status: 401 });
    }

    if (!projectId) {
      return new Response(JSON.stringify({ error: 'Project ID is required' }), { status: 400 });
    }

    // Check if the project exists and belongs to the user's company
    const project = await prisma.projects.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return new Response(JSON.stringify({ error: 'Project not found' }), { status: 404 });
    }

    if (project.company_id !== companyId) {
      return new Response(JSON.stringify({ error: 'Unauthorized to delete this project' }), { status: 403 });
    }

    // Finally, delete the project. 
    // Prisma's Cascade delete will handle tasks, task_assignees, task_comments, etc.
    // task_activity and notifications are preserved (SetNull).
    await prisma.projects.delete({
      where: { id: projectId },
    });

    return new Response(JSON.stringify({ message: 'Project and all associated data deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error('Error deleting project:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete project' }), { status: 500 });
  }
}

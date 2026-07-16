import { connectToDatabase } from '../../util/db';

/**
 * Helper to dispatch notifications.
 * @param {Object} params
 * @param {string} params.type - 'notice', 'task_update', 'activity', 'reminder'
 * @param {string} params.content - Body of the notification
 * @param {string} [params.title] - Optional title
 * @param {number} [params.company_id] - Associated company
 * @param {number} [params.actor_id] - User who triggered the action
 * @param {number} [params.task_id] - Associated task ID
 * @param {number[]} [params.recipient_ids] - Explicit recipients. If empty & company_id provided for a notice, it will broadcast.
 */
export async function createNotification({
  type,
  content,
  title = null,
  company_id = null,
  actor_id = null,
  task_id = null,
  image_url = null,
  recipient_ids = []
}) {
  try {
    const pool = await connectToDatabase();
    let finalRecipients = [...recipient_ids];
    let activeCompanyId = company_id ? parseInt(company_id, 10) : null;

    // Fallback: If company_id is missing but we have an actor, fetch it from DB
    if (!activeCompanyId && actor_id) {
      const [[actor]] = await pool.query('SELECT company_id FROM users WHERE id = ?', [actor_id]);
      if (actor) {
        activeCompanyId = actor.company_id;
      }
    }

    // Broadcast notice to all company users if no specific recipients
    if (type === 'notice' && finalRecipients.length === 0 && activeCompanyId) {
      const [users] = await pool.query('SELECT id FROM users WHERE company_id = ?', [activeCompanyId]);
      finalRecipients = users.map(u => u.id);
    }
    
    // Broadcast task updates and activities to assignees AND all admins
    if (['task_update', 'activity'].includes(type) && activeCompanyId) {
      // 1. Fetch admins
      const [admins] = await pool.query("SELECT id FROM users WHERE company_id = ? AND role = 'admin'", [activeCompanyId]);
      const adminIds = admins.map(a => a.id);

      // 2. Fetch assignees (if task_id exists)
      let assigneeIds = [];
      if (task_id) {
        const [assignees] = await pool.query('SELECT user_id FROM task_assignees WHERE task_id = ?', [task_id]);
        assigneeIds = assignees.map(a => a.user_id);
      }

      // Combine explicitly passed recipients, admins, and assignees.
      const combined = new Set([...finalRecipients, ...adminIds, ...assigneeIds]);
      finalRecipients = Array.from(combined);
    }

    if (finalRecipients.length === 0) {
      console.log('No recipients for notification, skipping dispatch.');
      return null;
    }

    // Insert the notification
    const [result] = await pool.query(
      'INSERT INTO notifications (type, content, title, image_url, company_id, actor_id, task_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
      [type, content, title, image_url, activeCompanyId, actor_id, task_id]
    );
    const notificationId = result.insertId;

    // Insert recipients
    for (const userId of finalRecipients) {
      await pool.query(
        'INSERT INTO notification_recipients (notification_id, user_id, is_read) VALUES (?, ?, false)',
        [notificationId, userId]
      );
    }

    return { id: notificationId, success: true };
  } catch (error) {
    console.error('Error creating notification:', error);
    // Don't throw so it doesn't break main workflows
    return null; 
  }
}

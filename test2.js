const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'managefy'
  });

  const [rows] = await connection.execute(`
    SELECT ta.id, ta.activity_message, ta.created_at, ta.task_id, t.name as task_name
    FROM task_activity ta
    JOIN tasks t ON ta.task_id = t.id
    WHERE t.project_id = 28
    ORDER BY ta.created_at DESC
    LIMIT 5
  `);
  console.log(rows);
  await connection.end();
}
main();

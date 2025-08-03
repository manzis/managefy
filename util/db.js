// utils/db.js
import mysql from 'mysql2/promise';

let pool;

export function connectToDatabase() {
  if (!pool) {
    pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'managefy',
      waitForConnections: true,
      connectionLimit: 10,    // Adjust as needed
      queueLimit: 0,
    });
  }
  return pool;
}

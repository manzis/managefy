// Import bcryptjs
const bcrypt = require('bcryptjs');

// Your password to hash
const password = 'admin123';
const saltRounds = 10;

// Generate hash and log it to the console
bcrypt.hash(password, saltRounds, function(err, hash) {
  if (err) {
    console.error('Error hashing:', err);
  } else {
    console.log('Hashed Password:', hash);
  }
});

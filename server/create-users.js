// Quick script to create demo users
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'dogshow_db',
  user: 'postgres',
  password: 'postgres',
});

async function createUsers() {
  try {
    console.log('Creating demo users...');
    
    // Hash passwords
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const userPassword = await bcrypt.hash('User@123', 10);
    
    // Create users
    await pool.query(`
      INSERT INTO users (username, email, password, role, is_active) 
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
    `, ['superadmin', 'admin@dogshow.com', adminPassword, 'SUPER_ADMIN', true]);
    
    await pool.query(`
      INSERT INTO users (username, email, password, role, is_active) 
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
    `, ['admin1', 'admin1@dogshow.com', adminPassword, 'ADMIN', true]);
    
    await pool.query(`
      INSERT INTO users (username, email, password, role, is_active) 
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
    `, ['user1', 'user1@dogshow.com', userPassword, 'USER', true]);
    
    console.log('✅ Demo users created!');
    console.log('');
    console.log('Login credentials:');
    console.log('  Super Admin: admin@dogshow.com / Admin@123');
    console.log('  Admin: admin1@dogshow.com / Admin@123');
    console.log('  User: user1@dogshow.com / User@123');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Error creating users:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createUsers();



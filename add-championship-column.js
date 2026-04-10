import pkg from 'pg';
const { Pool } = pkg;
import 'dotenv/config';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function addChampionshipColumn() {
  const client = await pool.connect();
  
  try {
    // Check if column already exists
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'matches' AND column_name = 'championship';
    `);
    
    if (checkResult.rows.length > 0) {
      console.log('✓ Championship column already exists');
      return;
    }
    
    // Add the championship column
    await client.query(`
      ALTER TABLE "matches" 
      ADD COLUMN "championship" text DEFAULT 'Unknown' NOT NULL;
    `);
    
    console.log('✓ Championship column added successfully');
  } catch (error) {
    console.error('Error adding championship column:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

addChampionshipColumn();

import { Pool } from "pg";

// Create a new PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Required for some cloud database services
  },
});

// Helper function to run SQL queries
export async function query(text: string, params?: any[]) {
  try {
    const start = Date.now();
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log("executed query", { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error("Error executing query", error);
    throw error;
  }
}

// Initialize database tables if they don't exist
export async function initDb() {
  try {
    // Create expenses table
    await query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id SERIAL PRIMARY KEY,
        amount DECIMAL(10,2) NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        project_id INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create incomes table
    await query(`
      CREATE TABLE IF NOT EXISTS incomes (
        id SERIAL PRIMARY KEY,
        amount DECIMAL(10,2) NOT NULL,
        description TEXT NOT NULL,
        source TEXT NOT NULL,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        project_id INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create projects table
    await query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        budget DECIMAL(10,2),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    // Create bank_accounts table
    await query(`
      CREATE TABLE IF NOT EXISTS bank_accounts (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        balance DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Error initializing database", error);
    throw error;
  }
}

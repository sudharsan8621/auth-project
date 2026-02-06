import { Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private pool: Pool;

  async onModuleInit() {
    await this.connectWithRetry();
  }

  private async connectWithRetry(retries = 10) {
    for (let i = 0; i < retries; i++) {
      try {
        this.pool = new Pool({
          host: process.env.DATABASE_HOST || 'postgres',
          port: 5432,
          user: process.env.DATABASE_USER || 'authuser',
          password: process.env.DATABASE_PASSWORD || 'authpass123',
          database: process.env.DATABASE_NAME || 'authdb',
        });
        await this.pool.query('SELECT 1');
        console.log('Database connected!');
        await this.initTables();
        return;
      } catch (err) {
        console.log('Database connection failed, retrying in 3s... (' + (i+1) + '/' + retries + ')');
        await new Promise(r => setTimeout(r, 3000));
      }
    }
    throw new Error('Could not connect to database');
  }

  private async initTables() {
    await this.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await this.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        token_hash VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        revoked BOOLEAN DEFAULT FALSE
      )
    `);
    console.log('Tables created!');
  }

  async query(text: string, params?: any[]) {
    return this.pool.query(text, params);
  }
}
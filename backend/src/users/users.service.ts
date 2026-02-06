import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CryptoService } from '../crypto/crypto.service';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService, private crypto: CryptoService) {}

  async findByEmail(email: string) {
    const result = await this.db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    return result.rows[0] || null;
  }

  async findById(id: number) {
    const result = await this.db.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async create(data: { email: string; password: string; firstName: string; lastName: string }) {
    const hash = await this.crypto.hashPassword(data.password);
    const result = await this.db.query(
      'INSERT INTO users (email, password_hash, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING *',
      [data.email.toLowerCase(), hash, data.firstName, data.lastName]
    );
    return result.rows[0];
  }

  async verifyPassword(user: any, password: string) {
    return this.crypto.verifyPassword(password, user.password_hash);
  }
}
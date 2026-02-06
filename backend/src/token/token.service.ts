import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CryptoService } from '../crypto/crypto.service';

@Injectable()
export class TokenService {
  private accessSecret = process.env.JWT_ACCESS_SECRET || 'accesssecret';
  private refreshSecret = process.env.JWT_REFRESH_SECRET || 'refreshsecret';

  constructor(private db: DatabaseService, private crypto: CryptoService) {}

  async generateTokens(userId: number, email: string) {
    const accessToken = this.crypto.createJwt({ userId, email }, this.accessSecret, 900);
    const refreshToken = this.crypto.generateToken();
    const hash = this.crypto.hashToken(refreshToken);
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.db.query('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)', [userId, hash, expires]);
    return { accessToken, refreshToken };
  }

  verifyAccess(token: string) {
    return this.crypto.verifyJwt(token, this.accessSecret);
  }

  async verifyRefresh(token: string) {
    const hash = this.crypto.hashToken(token);
    const result = await this.db.query('SELECT user_id FROM refresh_tokens WHERE token_hash = $1 AND expires_at > NOW() AND revoked = FALSE', [hash]);
    return result.rows[0] || null;
  }

  async revokeRefresh(token: string) {
    const hash = this.crypto.hashToken(token);
    await this.db.query('UPDATE refresh_tokens SET revoked = TRUE WHERE token_hash = $1', [hash]);
  }

  getExpiries() {
    return { access: 900, refresh: 604800 };
  }
}
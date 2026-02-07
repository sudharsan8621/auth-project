import { CryptoService } from '../crypto.service';

describe('CryptoService', () => {
  let service: CryptoService;

  beforeEach(() => {
    service = new CryptoService();
  });

  // PASSWORD HASHING TESTS
  describe('hashPassword', () => {
    it('should hash password and return salt:hash format', async () => {
      const password = 'TestPassword123';
      const hash = await service.hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).toContain(':');
      expect(hash.split(':').length).toBe(2);
    });

    it('should generate different hashes for same password', async () => {
      const password = 'TestPassword123';
      const hash1 = await service.hashPassword(password);
      const hash2 = await service.hashPassword(password);
      
      expect(hash1).not.toBe(hash2);
    });
  });

  // PASSWORD VERIFICATION TESTS
  describe('verifyPassword', () => {
    const testCases = [
      { password: 'CorrectPassword', verify: 'CorrectPassword', expected: true, description: 'correct password' },
      { password: 'CorrectPassword', verify: 'WrongPassword', expected: false, description: 'wrong password' },
      { password: 'CaseSensitive', verify: 'casesensitive', expected: false, description: 'case mismatch' },
    ];

    testCases.forEach(({ password, verify, expected, description }) => {
      it(`should return ${expected} for ${description}`, async () => {
        const hash = await service.hashPassword(password);
        const result = await service.verifyPassword(verify, hash);
        expect(result).toBe(expected);
      });
    });
  });

  // JWT TESTS
  describe('JWT operations', () => {
    const secret = 'testsecret123456789012345678901234';
    const payload = { userId: 1, email: 'test@test.com' };

    it('should create valid JWT token', () => {
      const token = service.createJwt(payload, secret, 3600);
      
      expect(token).toBeDefined();
      expect(token.split('.').length).toBe(3);
    });

    it('should verify valid JWT token', () => {
      const token = service.createJwt(payload, secret, 3600);
      const verified = service.verifyJwt(token, secret);
      
      expect(verified).toBeDefined();
      expect(verified.userId).toBe(payload.userId);
      expect(verified.email).toBe(payload.email);
    });

    it('should reject token with wrong secret', () => {
      const token = service.createJwt(payload, secret, 3600);
      const verified = service.verifyJwt(token, 'wrongsecret12345678901234567890');
      
      expect(verified).toBeNull();
    });

    it('should reject expired token', () => {
      const token = service.createJwt(payload, secret, -1); // Already expired
      const verified = service.verifyJwt(token, secret);
      
      expect(verified).toBeNull();
    });

    // TABLE-DRIVEN JWT TESTS
    const jwtTestCases = [
      { payload: { id: 1 }, expiry: 3600, shouldPass: true, description: 'valid token' },
      { payload: { id: 2, role: 'admin' }, expiry: 7200, shouldPass: true, description: 'token with role' },
      { payload: {}, expiry: 100, shouldPass: true, description: 'empty payload' },
    ];

    jwtTestCases.forEach(({ payload, expiry, shouldPass, description }) => {
      it(`should handle ${description}`, () => {
        const token = service.createJwt(payload, secret, expiry);
        const verified = service.verifyJwt(token, secret);
        
        if (shouldPass) {
          expect(verified).toBeDefined();
        }
      });
    });
  });

  // TOKEN GENERATION TESTS
  describe('generateToken', () => {
    it('should generate unique tokens', () => {
      const token1 = service.generateToken();
      const token2 = service.generateToken();
      
      expect(token1).not.toBe(token2);
    });

    it('should generate token of correct length', () => {
      const token = service.generateToken();
      expect(token.length).toBe(128); // 64 bytes = 128 hex chars
    });
  });

  // HASH TOKEN TESTS
  describe('hashToken', () => {
    it('should produce consistent hash for same input', () => {
      const token = 'testtoken123';
      const hash1 = service.hashToken(token);
      const hash2 = service.hashToken(token);
      
      expect(hash1).toBe(hash2);
    });

    it('should produce different hash for different input', () => {
      const hash1 = service.hashToken('token1');
      const hash2 = service.hashToken('token2');
      
      expect(hash1).not.toBe(hash2);
    });
  });
});
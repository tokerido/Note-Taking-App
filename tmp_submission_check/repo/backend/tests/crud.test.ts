import mongoose from 'mongoose';
import request from 'supertest';
import app from '../expressApp'; 
import dotenv from 'dotenv';

let server: any;
let authToken: string;
let testUserId: string;

beforeAll(async () => {
  dotenv.config();
  await mongoose.connect(process.env.MONGODB_CONNECTION_URL || '');
  server = app.listen(4000); // Use a different port for tests
  
  // Create a test user and get auth token
  const uniqueUsername = `testuser_${Date.now()}`;
  const signupResponse = await request(app)
    .post('/api/users/create-user')
    .send({
      name: 'Test User',
      email: 'test@example.com',
      username: uniqueUsername,
      password: 'testpass123'
    });
  
  testUserId = signupResponse.body._id;
  
  const loginResponse = await request(app)
    .post('/api/users/login')
    .send({
      username: uniqueUsername,
      password: 'testpass123'
    });
  
  authToken = loginResponse.body.token;
});

afterAll(async () => {
  await mongoose.connection.close();
  server.close();
});

describe('CRUD Tests', () => {
  it('should create a new note with authentication', async () => {
    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Test Note Backend',
        content: 'This is a test note',
        author: { name: 'John Doe', email: 'john@example.com' },
      });
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('_id');
    expect(response.body.title).toBe('Test Note Backend');
  });

  it('should fetch all notes without authentication', async () => {
    const response = await request(app).get('/api/notes');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('should update a note by ID with authentication', async () => {
    const newNote = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Note to Update',
        content: 'This note will be updated',
        author: { name: 'Jane Doe', email: 'jane@example.com' },
      });

    const response = await request(app)
      .put(`/api/notes/${newNote.body._id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'Updated Note', content: 'Updated content' });
    expect(response.status).toBe(200);
    expect(response.body.title).toBe('Updated Note');
  });

  it('should delete a note by ID with authentication', async () => {
    const newNote = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Note to Delete',
        content: 'This note will be deleted',
        author: { name: 'Jane Doe', email: 'jane@example.com' },
      });

    const response = await request(app)
      .delete(`/api/notes/${newNote.body._id}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(response.status).toBe(204);
  });

  it('should reject note creation without authentication', async () => {
    const response = await request(app)
      .post('/api/notes')
      .send({
        title: 'Unauthorized Note',
        content: 'This should fail',
        author: { name: 'Hacker', email: 'hacker@example.com' },
      });
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'token missing');
  });

  it('should reject note update without authentication', async () => {
    // First create a note with authentication
    const newNote = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Protected Note',
        content: 'This note is protected',
        author: { name: 'Owner', email: 'owner@example.com' },
      });

    // Try to update without authentication
    const response = await request(app)
      .put(`/api/notes/${newNote.body._id}`)
      .send({ title: 'Hacked Note', content: 'Hacked content' });
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'token missing');
  });

  it('should reject note deletion without authentication', async () => {
    // First create a note with authentication
    const newNote = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Protected Note 2',
        content: 'This note is also protected',
        author: { name: 'Owner', email: 'owner@example.com' },
      });

    // Try to delete without authentication
    const response = await request(app)
      .delete(`/api/notes/${newNote.body._id}`);
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'token missing');
  });
});

describe('Authentication Tests', () => {
  describe('User Registration (/api/users/create-user)', () => {
    it('should create a new user with valid data', async () => {
      const uniqueUsername = `newuser_${Date.now()}`;
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'New Test User',
          email: 'newuser@example.com',
          username: uniqueUsername,
          password: 'newpass123'
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('_id');
      expect(response.body.name).toBe('New Test User');
      expect(response.body.email).toBe('newuser@example.com');
      expect(response.body.username).toBe(uniqueUsername);
      expect(response.body).not.toHaveProperty('password'); // Password should not be returned
    });

    it('should reject user creation with missing required fields', async () => {
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Incomplete User',
          email: 'incomplete@example.com'
          // Missing username and password
        });
      
      expect(response.status).toBe(400);
    });

    it('should reject user creation with duplicate username', async () => {
      const duplicateUsername = `duplicate_${Date.now()}`;
      
      // Create first user
      await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'First User',
          email: 'first@example.com',
          username: duplicateUsername,
          password: 'firstpass123'
        });

      // Try to create second user with same username
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Second User',
          email: 'second@example.com',
          username: duplicateUsername,
          password: 'secondpass123'
        });
      
      expect(response.status).toBe(400);
    });

  });

  describe('User Login (/api/users/login)', () => {
    let testUser: any;

    beforeAll(async () => {
      // Create a test user for login tests
      const uniqueUsername = `loginuser_${Date.now()}`;
      testUser = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Login Test User',
          email: 'logintest@example.com',
          username: uniqueUsername,
          password: 'loginpass123'
        });
      testUser.username = uniqueUsername;
      testUser.password = 'loginpass123';
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: testUser.username,
          password: testUser.password
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('username');
      expect(response.body.username).toBe(testUser.username);
      expect(response.body).not.toHaveProperty('password'); // Password should not be returned
    });

    it('should reject login with invalid username', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: 'nonexistentuser',
          password: testUser.password
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should reject login with invalid password', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: testUser.username,
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should reject login with missing credentials', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: testUser.username
          // Missing password
        });
      
      expect(response.status).toBe(400);
    });

    it('should reject login with empty credentials', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: '',
          password: ''
        });
      
      expect(response.status).toBe(400);
    });

    it('should return valid JWT token that can be used for authentication', async () => {
      const loginResponse = await request(app)
        .post('/api/users/login')
        .send({
          username: testUser.username,
          password: testUser.password
        });
      
      expect(loginResponse.status).toBe(200);
      const token = loginResponse.body.token;
      
      // Test that the token works for authenticated endpoints
      const noteResponse = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Token Test Note',
          content: 'This note tests the JWT token',
          author: { name: 'Token Tester', email: 'token@example.com' },
        });
      
      expect(noteResponse.status).toBe(201);
    });
  });

  describe('Token Authentication Middleware', () => {
    it('should reject requests with invalid token format', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', 'Bearer invalid-token-format')
        .send({
          title: 'Invalid Token Note',
          content: 'This should fail',
          author: { name: 'Hacker', email: 'hacker@example.com' },
        });
      
      expect(response.status).toBe(401);
    });

    it('should reject requests with malformed authorization header', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', 'InvalidFormat')
        .send({
          title: 'Malformed Auth Note',
          content: 'This should fail',
          author: { name: 'Hacker', email: 'hacker@example.com' },
        });
      
      expect(response.status).toBe(401);
    });

    it('should reject requests with expired token', async () => {
      // Note: This would require creating an expired token or mocking JWT
      // For now, we'll test with a clearly invalid token
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired.token')
        .send({
          title: 'Expired Token Note',
          content: 'This should fail',
          author: { name: 'Hacker', email: 'hacker@example.com' },
        });
      
      expect(response.status).toBe(401);
    });
  });
});

describe('README Backend Test Requirements - hw3', () => {
  describe('POST /api/users/create-user - Create new user', () => {
    it('should create a new user with required Mongo fields', async () => {
      const uniqueUsername = `readmeuser_${Date.now()}`;
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'README Test User',
          email: 'readme@test.com',
          username: uniqueUsername,
          password: 'testpass123'
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('_id');
      expect(response.body.name).toBe('README Test User');
      expect(response.body.email).toBe('readme@test.com');
      expect(response.body.username).toBe(uniqueUsername);
      expect(response.body).not.toHaveProperty('passwordHash'); // Should not return password hash for security
      expect(response.body).not.toHaveProperty('password'); // Raw password should not be returned
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Incomplete User',
          email: 'incomplete@test.com'
          // Missing username and password
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/users/login - Login with username and password', () => {
    it('should return signed token on successful login', async () => {
      const uniqueUsername = `logintest_${Date.now()}`;
      
      // Create user first
      await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Login Test User',
          email: 'logintest@test.com',
          username: uniqueUsername,
          password: 'testpass123'
        });

      // Login with correct credentials
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: uniqueUsername,
          password: 'testpass123'
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(typeof response.body.token).toBe('string');
      expect(response.body.token.length).toBeGreaterThan(0);
    });

    it('should return 401 for incorrect credentials as per README', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: 'nonexistentuser',
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 for unknown user as per README', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: 'unknownuser_' + Date.now(),
          password: 'anypassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });
  });
});

describe('Backend Error Handling - README Requirements', () => {
  describe('401 Unauthorized Error Handling', () => {
    it('should return 401 for requests without authentication token', async () => {
      const response = await request(app)
        .post('/api/notes')
        .send({
          title: 'Unauthorized Note',
          content: 'This should fail'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 for requests with invalid token', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', 'Bearer invalidtoken123')
        .send({
          title: 'Invalid Token Note',
          content: 'This should fail'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 for login with incorrect credentials', async () => {
      const uniqueUsername = `errortest_${Date.now()}`;
      
      // Create user first
      await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Error Test User',
          email: 'errortest@test.com',
          username: uniqueUsername,
          password: 'correctpass123'
        });

      // Try login with wrong password
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: uniqueUsername,
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('400 Bad Request Error Handling', () => {
    it('should return 400 for user creation with missing fields', async () => {
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Incomplete User'
          // Missing email, username, password
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for note creation with missing title/content', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Note'
          // Missing content
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Title and content are required');
    });

    it('should return 400 for duplicate username', async () => {
      const duplicateUsername = `duplicate_error_${Date.now()}`;
      
      // Create first user
      await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'First User',
          email: 'first@example.com',
          username: duplicateUsername,
          password: 'password123'
        });

      // Try to create second user with same username
      const response = await request(app)
        .post('/api/users/create-user')
        .send({
          name: 'Second User',
          email: 'second@example.com',
          username: duplicateUsername,
          password: 'password456'
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Global Error Handler', () => {
    it('should use consistent error response format', async () => {
      const response = await request(app)
        .post('/api/users/login')
        .send({
          username: 'testuser',
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
      expect(typeof response.body.error).toBe('string');
      expect(response.body).not.toHaveProperty('message'); // Should use 'error' field consistently
    });
  });

  describe('README Backend Requirements', () => {
    describe('User Creation (/users endpoint)', () => {
      it('should create a new user with all required fields', async () => {
        const uniqueUsername = `readme_test_${Date.now()}`;
        const response = await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'README Test User',
            email: 'readme@test.com',
            username: uniqueUsername,
            password: 'testpass123'
          });
        
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('_id');
        expect(response.body).toHaveProperty('name', 'README Test User');
        expect(response.body).toHaveProperty('email', 'readme@test.com');
        expect(response.body).toHaveProperty('username', uniqueUsername);
        expect(response.body).not.toHaveProperty('password'); // Should not return password
        expect(response.body).not.toHaveProperty('passwordHash'); // Should not return password hash
      });

      it('should return 400 for missing name field', async () => {
        const response = await request(app)
          .post('/api/users/create-user')
          .send({
            email: 'test@example.com',
            username: 'testuser',
            password: 'testpass123'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('All fields');
      });

      it('should return 400 for missing email field', async () => {
        const response = await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'Test User',
            username: 'testuser',
            password: 'testpass123'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('All fields');
      });

      it('should return 400 for missing username field', async () => {
        const response = await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'Test User',
            email: 'test@example.com',
            password: 'testpass123'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('All fields');
      });

      it('should return 400 for missing password field', async () => {
        const response = await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'Test User',
            email: 'test@example.com',
            username: 'testuser'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('All fields');
      });

      it('should return 400 for duplicate username', async () => {
        const duplicateUsername = `duplicate_readme_${Date.now()}`;
        
        // Create first user
        await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'First User',
            email: 'first@example.com',
            username: duplicateUsername,
            password: 'password123'
          });

        // Try to create second user with same username
        const response = await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'Second User',
            email: 'second@example.com',
            username: duplicateUsername,
            password: 'password456'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
      });
    });

    describe('User Login (/login endpoint)', () => {
      it('should login user with correct credentials and return signed token', async () => {
        const uniqueUsername = `login_test_${Date.now()}`;
        
        // Create user first
        await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'Login Test User',
            email: 'login@test.com',
            username: uniqueUsername,
            password: 'testpass123'
          });

        // Login with correct credentials
        const response = await request(app)
          .post('/api/users/login')
          .send({
            username: uniqueUsername,
            password: 'testpass123'
          });
        
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('token');
        expect(response.body).toHaveProperty('username', uniqueUsername);
        expect(response.body).toHaveProperty('name', 'Login Test User');
        expect(response.body).toHaveProperty('email', 'login@test.com');
        expect(typeof response.body.token).toBe('string');
        expect(response.body.token.length).toBeGreaterThan(0);
      });

      it('should return 401 for unknown username', async () => {
        const response = await request(app)
          .post('/api/users/login')
          .send({
            username: 'unknownuser_' + Date.now(),
            password: 'anypassword'
          });
        
        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Invalid username or password');
      });

      it('should return 401 for incorrect password', async () => {
        const uniqueUsername = `wrong_pass_test_${Date.now()}`;
        
        // Create user first
        await request(app)
          .post('/api/users/create-user')
          .send({
            name: 'Wrong Pass Test User',
            email: 'wrongpass@test.com',
            username: uniqueUsername,
            password: 'correctpass123'
          });

        // Try login with wrong password
        const response = await request(app)
          .post('/api/users/login')
          .send({
            username: uniqueUsername,
            password: 'wrongpassword'
          });
        
        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Invalid username or password');
      });

      it('should return 400 for missing username', async () => {
        const response = await request(app)
          .post('/api/users/login')
          .send({
            password: 'testpass123'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Username and password are required');
      });

      it('should return 400 for missing password', async () => {
        const response = await request(app)
          .post('/api/users/login')
          .send({
            username: 'testuser'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Username and password are required');
      });

      it('should return 400 for empty username', async () => {
        const response = await request(app)
          .post('/api/users/login')
          .send({
            username: '',
            password: 'testpass123'
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Username and password are required');
      });

      it('should return 400 for empty password', async () => {
        const response = await request(app)
          .post('/api/users/login')
          .send({
            username: 'testuser',
            password: ''
          });
        
        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Username and password are required');
      });
    });

    describe('Authentication Token Tests', () => {
      it('should return 401 for missing authorization header', async () => {
        const response = await request(app)
          .post('/api/notes')
          .send({
            title: 'Test Note',
            content: 'Test Content'
          });
        
        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('token missing');
      });

      it('should return 401 for invalid token format', async () => {
        const response = await request(app)
          .post('/api/notes')
          .set('Authorization', 'InvalidToken')
          .send({
            title: 'Test Note',
            content: 'Test Content'
          });
        
        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('token missing');
      });

      it('should return 401 for invalid JWT token', async () => {
        const response = await request(app)
          .post('/api/notes')
          .set('Authorization', 'Bearer invalidjwttoken')
          .send({
            title: 'Test Note',
            content: 'Test Content'
          });
        
        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('token invalid');
      });
    });
  });
});
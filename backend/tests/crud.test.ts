// import request from 'supertest';
// import app from '../expressApp';
// import Note from '../models/Note';

// describe('CRUD Tests', () => {
//   beforeAll(async () => {
//     await Note.deleteMany(); // Clear the database
//   });

//   it('should create a new note', async () => {
//     const response = await request(app)
//       .post('/api/notes')
//       .send({ title: 'Test Note', content: 'This is a test note' });
//     expect(response.status).toBe(201);
//     expect(response.body.title).toBe('Test Note');
//   });

//   // Add tests for GET, PUT, DELETE
// });

//TODO
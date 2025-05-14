import mongoose from 'mongoose';
import request from 'supertest';
import app from '../expressApp'; 
import dotenv from 'dotenv';

let server: any;

beforeAll(async () => {
  dotenv.config();
  await mongoose.connect(process.env.MONGODB_CONNECTION_URL || '');
  server = app.listen(4000); // Use a different port for tests
});

afterAll(async () => {
  await mongoose.connection.close();
  server.close();
});

describe('CRUD Tests', () => {
  it('should create a new note', async () => {
    const response = await request(app)
      .post('/api/notes')
      .send({
        title: 'Test Note Backend',
        content: 'This is a test note',
        author: { name: 'John Doe', email: 'john@example.com' },
      });
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('_id');
    expect(response.body.title).toBe('Test Note Backend');
  });

  it('should fetch all notes', async () => {
    const response = await request(app).get('/api/notes');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('should update a note by ID', async () => {
    const newNote = await request(app)
      .post('/api/notes')
      .send({
        title: 'Note to Update',
        content: 'This note will be updated',
        author: { name: 'Jane Doe', email: 'jane@example.com' },
      });

    const response = await request(app)
      .put(`/api/notes/${newNote.body._id}`)
      .send({ title: 'Updated Note', content: 'Updated content' });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe('Updated Note');
  });

  it('should delete a note by ID', async () => {
    const newNote = await request(app)
      .post('/api/notes')
      .send({
        title: 'Note to Delete',
        content: 'This note will be deleted',
        author: { name: 'Jane Doe', email: 'jane@example.com' },
      });

    const response = await request(app).delete(`/api/notes/${newNote.body._id}`);
    expect(response.status).toBe(204);
  });
});
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';

let mongo;
let app;
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});
afterEach(async () => { await Promise.all(Object.values(mongoose.connection.collections).map(c => c.deleteMany({}))); });
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

test('signup stores a hashed password and creates a learner session', async () => {
  const response = await request(app).post('/api/auth/signup').send({ name: 'Taylor Learner', email: 'TAYLOR@example.com', password: 'correct-horse-1' });
  expect(response.status).toBe(201);
  expect(response.body.data.user.role).toBe('learner');
  expect(response.body.data.accessToken).toBeTruthy();
  expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
  const stored = await User.findOne({ email: 'taylor@example.com' }).select('+passwordHash');
  expect(stored.passwordHash).not.toBe('correct-horse-1');
});

test('login rejects incorrect credentials with a consistent error', async () => {
  await request(app).post('/api/auth/signup').send({ name: 'Taylor Learner', email: 'taylor@example.com', password: 'correct-horse-1' });
  const response = await request(app).post('/api/auth/login').send({ email: 'taylor@example.com', password: 'wrong-password' });
  expect(response.status).toBe(401);
  expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
});

test('refresh rotates the refresh token and logout revokes the replacement', async () => {
  const signup = await request(app).post('/api/auth/signup').send({ name: 'Taylor Learner', email: 'taylor@example.com', password: 'correct-horse-1' });
  const originalCookie = signup.headers['set-cookie'][0].split(';')[0];
  const refreshed = await request(app).post('/api/auth/refresh').set('Cookie', originalCookie);
  expect(refreshed.status).toBe(200);
  const replacementCookie = refreshed.headers['set-cookie'][0].split(';')[0];
  expect(replacementCookie).not.toBe(originalCookie);
  expect((await request(app).post('/api/auth/refresh').set('Cookie', originalCookie)).status).toBe(401);
  expect((await request(app).post('/api/auth/logout').set('Cookie', replacementCookie)).status).toBe(200);
  expect((await request(app).post('/api/auth/refresh').set('Cookie', replacementCookie)).status).toBe(401);
});

test('protected current-user route requires a valid access token', async () => {
  expect((await request(app).get('/api/auth/me')).status).toBe(401);
  const signup = await request(app).post('/api/auth/signup').send({ name: 'Taylor Learner', email: 'taylor@example.com', password: 'correct-horse-1' });
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${signup.body.data.accessToken}`);
  expect(me.status).toBe(200);
  expect(me.body.data.user.email).toBe('taylor@example.com');
});

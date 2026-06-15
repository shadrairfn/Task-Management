process.env.DATABASE_URL = 'file:./test.db';

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { execSync } from 'child_process';
import * as fs from 'fs';
import { AppModule } from './../src/app.module';

describe('Task Management API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    try {
      if (fs.existsSync('./test.db')) {
        fs.unlinkSync('./test.db');
      }
      if (fs.existsSync('./test.db-journal')) {
        fs.unlinkSync('./test.db-journal');
      }
    } catch (err) {
    }

    try {
      execSync('npx prisma db push --accept-data-loss --force-reset --url file:./test.db', { stdio: 'inherit' });
    } catch (error) {
      console.error('Gagal push skema database:', error);
      throw error;
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();

    setTimeout(() => {
      try {
        if (fs.existsSync('./test.db')) {
          fs.unlinkSync('./test.db');
        }
        if (fs.existsSync('./test.db-journal')) {
          fs.unlinkSync('./test.db-journal');
        }
      } catch (err) {}
    }, 500);
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  describe('Auth Module', () => {
    const user = {
      email: 'test123@example.com',
      password: 'password123',
    };

    it('should register a new user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(user)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe(user.email);
      expect(response.body).not.toHaveProperty('password');
    });

    it('should not register a duplicate user', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(user)
        .expect(409);
    });

    it('should login and return access_token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(user)
        .expect(200);

      expect(response.body).toHaveProperty('access_token');
    });

    it('should fail login with wrong credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: 'wrongpassword',
        })
        .expect(401);
    });
  });

  describe('Tasks Module & Ownership Guards', () => {
    let tokenUserA: string;
    let tokenUserB: string;
    let taskUserAId: string;

    const userA = { email: 'usera123@example.com', password: 'password123' };
    const userB = { email: 'userb123@example.com', password: 'password123' };

    beforeAll(async () => {
      await request(app.getHttpServer()).post('/auth/register').send(userA);
      const loginA = await request(app.getHttpServer()).post('/auth/login').send(userA);
      tokenUserA = loginA.body.access_token;

      await request(app.getHttpServer()).post('/auth/register').send(userB);
      const loginB = await request(app.getHttpServer()).post('/auth/login').send(userB);
      tokenUserB = loginB.body.access_token;
    });

    it('should refuse request without token', async () => {
      await request(app.getHttpServer())
        .get('/tasks')
        .expect(401);
    });

    it('should create a task for User A', async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({
          title: 'User A Task',
          description: 'Task description for User A',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('User A Task');
      expect(response.body.status).toBe('TODO');
      taskUserAId = response.body.id;
    });

    it('should get User A tasks but not User B tasks', async () => {
      const responseA = await request(app.getHttpServer())
        .get('/tasks')
        .set('Authorization', `Bearer ${tokenUserA}`)
        .expect(200);

      expect(responseA.body.length).toBe(1);
      expect(responseA.body[0].title).toBe('User A Task');

      const responseB = await request(app.getHttpServer())
        .get('/tasks')
        .set('Authorization', `Bearer ${tokenUserB}`)
        .expect(200);

      expect(responseB.body.length).toBe(0);
    });

    it('should get a task by ID for the owner', async () => {
      await request(app.getHttpServer())
        .get(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .expect(200);
    });

    it('should not allow User B to get User A task by ID', async () => {
      await request(app.getHttpServer())
        .get(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserB}`)
        .expect(404); 
    });

    it('should allow owner (User A) to update their task', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({
          title: 'User A Task Updated',
          status: 'IN_PROGRESS',
        })
        .expect(200);

      expect(response.body.title).toBe('User A Task Updated');
      expect(response.body.status).toBe('IN_PROGRESS');
    });

    it('should not allow User B to update User A task', async () => {
      await request(app.getHttpServer())
        .patch(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserB}`)
        .send({
          title: 'Malicious Update',
        })
        .expect(404);
    });

    it('should not allow User B to delete User A task', async () => {
      await request(app.getHttpServer())
        .delete(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserB}`)
        .expect(404);
    });

    it('should allow owner (User A) to delete their task', async () => {
      await request(app.getHttpServer())
        .delete(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .expect(200);

      await request(app.getHttpServer())
        .get(`/tasks/${taskUserAId}`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .expect(404);
    });
  });
});

import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { execSync } from 'node:child_process'
import request from 'supertest'
import { app } from '../src/app'

describe('Users routes', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(() => {
    execSync('npm run knex -- migrate:rollback --all')
    execSync('npm run knex -- migrate:latest')
  })

  it('should be able to create a new user', async () => {
    const response = await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'john@doe.com' })
      .expect(201)

    expect(response.get('Set-Cookie')).toEqual(
      expect.arrayContaining([expect.stringContaining('sessionId')]),
    )
  })

  it('should not be able to create a user with same email', async () => {
    await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'john@doe.com' })
      .expect(201)

    await request(app.server)
      .post('/users')
      .send({ name: 'John Doe', email: 'john@doe.com' })
      .expect(409)
  })
})

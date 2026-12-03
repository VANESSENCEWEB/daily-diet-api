import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { execSync } from 'node:child_process'
import request from 'supertest'
import { app } from '../src/app'

async function createUserAndGetCookies(email = 'john@doe.com') {
  const response = await request(app.server)
    .post('/users')
    .send({ name: 'John Doe', email })
    .expect(201)

  return response.get('Set-Cookie') ?? []
}

const meal = {
  name: 'Almoço',
  description: 'Arroz, feijão e frango',
  isOnDiet: true,
  date: '2026-12-03T12:00:00.000Z',
}

describe('Meals routes', () => {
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

  it('should be able to create a meal', async () => {
    const cookies = await createUserAndGetCookies()

    await request(app.server)
      .post('/meals')
      .set('Cookie', cookies)
      .send(meal)
      .expect(201)
  })

  it('should not be able to access meals without session', async () => {
    await request(app.server).get('/meals').expect(401)
  })

  it('should be able to list, get, update and delete a meal', async () => {
    const cookies = await createUserAndGetCookies()

    await request(app.server).post('/meals').set('Cookie', cookies).send(meal)

    const listResponse = await request(app.server)
      .get('/meals')
      .set('Cookie', cookies)
      .expect(200)

    expect(listResponse.body.meals).toHaveLength(1)
    const mealId = listResponse.body.meals[0].id

    const getResponse = await request(app.server)
      .get(`/meals/${mealId}`)
      .set('Cookie', cookies)
      .expect(200)

    expect(getResponse.body.meal).toEqual(
      expect.objectContaining({ name: 'Almoço' }),
    )

    await request(app.server)
      .put(`/meals/${mealId}`)
      .set('Cookie', cookies)
      .send({ ...meal, name: 'Jantar' })
      .expect(204)

    await request(app.server)
      .delete(`/meals/${mealId}`)
      .set('Cookie', cookies)
      .expect(204)

    await request(app.server)
      .get(`/meals/${mealId}`)
      .set('Cookie', cookies)
      .expect(404)
  })

  it('should not be able to see meals from another user', async () => {
    const cookiesA = await createUserAndGetCookies('a@teste.com')
    const cookiesB = await createUserAndGetCookies('b@teste.com')

    await request(app.server).post('/meals').set('Cookie', cookiesA).send(meal)

    const listA = await request(app.server).get('/meals').set('Cookie', cookiesA)
    const mealId = listA.body.meals[0].id

    await request(app.server)
      .get(`/meals/${mealId}`)
      .set('Cookie', cookiesB)
      .expect(404)
  })

  it('should be able to get user metrics', async () => {
    const cookies = await createUserAndGetCookies()

    const meals = [
      { ...meal, isOnDiet: true, date: '2026-12-03T08:00:00.000Z' },
      { ...meal, isOnDiet: true, date: '2026-12-03T12:00:00.000Z' },
      { ...meal, isOnDiet: false, date: '2026-12-03T16:00:00.000Z' },
      { ...meal, isOnDiet: true, date: '2026-12-03T20:00:00.000Z' },
    ]

    for (const item of meals) {
      await request(app.server).post('/meals').set('Cookie', cookies).send(item)
    }

    const response = await request(app.server)
      .get('/metrics')
      .set('Cookie', cookies)
      .expect(200)

    expect(response.body).toEqual({
      totalMeals: 4,
      totalMealsOnDiet: 3,
      totalMealsOffDiet: 1,
      bestOnDietSequence: 2,
    })
  })
})

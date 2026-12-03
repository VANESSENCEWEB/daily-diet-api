import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { knex } from '../database'
import { checkSessionIdExists } from '../middlewares/check-session-id-exists'

const mealBodySchema = z.object({
  name: z.string(),
  description: z.string(),
  isOnDiet: z.boolean(),
  date: z.coerce.date(),
})

const mealParamsSchema = z.object({
  id: z.uuid(),
})

export async function mealsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', checkSessionIdExists)

  // Criar refeição
  app.post('/', async (request, reply) => {
    const { name, description, isOnDiet, date } = mealBodySchema.parse(
      request.body,
    )

    await knex('meals').insert({
      id: randomUUID(),
      user_id: request.user!.id,
      name,
      description,
      is_on_diet: isOnDiet,
      date: date.toISOString(),
    })

    return reply.status(201).send()
  })

  // Listar refeições do usuário
  app.get('/', async (request) => {
    const meals = await knex('meals')
      .where({ user_id: request.user!.id })
      .orderBy('date', 'desc')

    return { meals }
  })

  // Ver uma refeição
  app.get('/:id', async (request, reply) => {
    const { id } = mealParamsSchema.parse(request.params)

    const meal = await knex('meals')
      .where({ id, user_id: request.user!.id })
      .first()

    if (!meal) {
      return reply.status(404).send({ error: 'Meal not found' })
    }

    return { meal }
  })

  // Editar refeição
  app.put('/:id', async (request, reply) => {
    const { id } = mealParamsSchema.parse(request.params)
    const { name, description, isOnDiet, date } = mealBodySchema.parse(
      request.body,
    )

    const meal = await knex('meals')
      .where({ id, user_id: request.user!.id })
      .first()

    if (!meal) {
      return reply.status(404).send({ error: 'Meal not found' })
    }

    await knex('meals').where({ id }).update({
      name,
      description,
      is_on_diet: isOnDiet,
      date: date.toISOString(),
      updated_at: knex.fn.now(),
    })

    return reply.status(204).send()
  })

  // Apagar refeição
  app.delete('/:id', async (request, reply) => {
    const { id } = mealParamsSchema.parse(request.params)

    const meal = await knex('meals')
      .where({ id, user_id: request.user!.id })
      .first()

    if (!meal) {
      return reply.status(404).send({ error: 'Meal not found' })
    }

    await knex('meals').where({ id }).delete()

    return reply.status(204).send()
  })
}

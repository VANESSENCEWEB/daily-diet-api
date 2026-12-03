import type { FastifyInstance } from 'fastify'
import { knex } from '../database'
import { checkSessionIdExists } from '../middlewares/check-session-id-exists'

export async function metricsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', checkSessionIdExists)

  app.get('/', async (request) => {
    const meals = await knex('meals')
      .where({ user_id: request.user!.id })
      .orderBy('date', 'asc')

    const totalMealsOnDiet = meals.filter((meal) => meal.is_on_diet).length
    const totalMealsOffDiet = meals.length - totalMealsOnDiet

    // melhor sequência de refeições seguidas dentro da dieta
    let currentSequence = 0
    let bestOnDietSequence = 0

    for (const meal of meals) {
      if (meal.is_on_diet) {
        currentSequence++
        bestOnDietSequence = Math.max(bestOnDietSequence, currentSequence)
      } else {
        currentSequence = 0
      }
    }

    return {
      totalMeals: meals.length,
      totalMealsOnDiet,
      totalMealsOffDiet,
      bestOnDietSequence,
    }
  })
}

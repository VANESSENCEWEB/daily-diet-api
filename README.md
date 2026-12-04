<p align="center">
  <img src="assets/banner.svg" alt="Daily Diet API" width="100%" />
</p>

<p align="center">
  API REST para controle de dieta diária: cada usuário registra suas refeições, marca se estão dentro ou fora da dieta e acompanha suas métricas.
</p>

---

## 🔄 Como funciona

<p align="center">
  <img src="assets/flow.svg" alt="Fluxo: o cliente cria o usuário e recebe um cookie de sessão; nas próximas requisições o middleware identifica o usuário pelo cookie e a API grava no SQLite" width="100%" />
</p>

1. **Cadastro:** `POST /users` cria o usuário e devolve um cookie `sessionId`.
2. **Identificação:** toda requisição para `/meals` e `/metrics` leva esse cookie. O middleware `checkSessionIdExists` encontra o usuário e bloqueia quem não estiver identificado (`401`).
3. **Isolamento:** todas as consultas filtram por `user_id`, então cada usuário só vê, edita e apaga as próprias refeições.

## 📊 Métricas

<p align="center">
  <img src="assets/metrics.svg" alt="Métricas: 8 refeições, 6 dentro da dieta, 2 fora, melhor sequência de 3 refeições seguidas dentro da dieta" width="100%" />
</p>

`GET /metrics` responde:

```json
{
  "totalMeals": 8,
  "totalMealsOnDiet": 6,
  "totalMealsOffDiet": 2,
  "bestOnDietSequence": 3
}
```

## 🚀 Tecnologias

| Camada | Ferramenta |
|---|---|
| Runtime | Node.js + TypeScript (tsx) |
| Servidor HTTP | Fastify + @fastify/cookie |
| Banco de dados | SQLite via Knex (migrations) |
| Validação | Zod |
| Testes | Vitest + Supertest (e2e) |
| Qualidade | ESLint (@rocketseat/eslint-config) |

## ✅ Funcionalidades

- [x] Criar usuário
- [x] Identificar o usuário entre as requisições (cookie de sessão)
- [x] Registrar refeição: nome, descrição, data e hora, dentro ou fora da dieta
- [x] Editar refeição
- [x] Apagar refeição
- [x] Listar todas as refeições do usuário
- [x] Visualizar uma única refeição
- [x] Métricas: total de refeições, dentro e fora da dieta, melhor sequência dentro da dieta
- [x] O usuário só pode ver, editar e apagar as refeições que ele criou

## 📌 Rotas

| Método | Rota | Descrição | Cookie |
|---|---|---|:---:|
| `POST` | `/users` | Cria um usuário e define o cookie `sessionId` | – |
| `POST` | `/meals` | Cria uma refeição | 🍪 |
| `GET` | `/meals` | Lista as refeições do usuário | 🍪 |
| `GET` | `/meals/:id` | Mostra uma refeição | 🍪 |
| `PUT` | `/meals/:id` | Edita uma refeição | 🍪 |
| `DELETE` | `/meals/:id` | Apaga uma refeição | 🍪 |
| `GET` | `/metrics` | Métricas do usuário | 🍪 |

**Corpo para criar ou editar uma refeição:**

```json
{
  "name": "Almoço",
  "description": "Arroz, feijão e frango",
  "isOnDiet": true,
  "date": "2026-12-03T12:00:00"
}
```

## ⚙️ Como rodar

```bash
# clonar o repositório
git clone https://github.com/VANESSENCEWEB/daily-diet-api.git
cd daily-diet-api

# instalar as dependências
npm install

# criar o arquivo de variáveis de ambiente
cp .env.example .env
# e preencher DATABASE_URL, por exemplo: ./db/app.db

# criar as tabelas
npm run knex -- migrate:latest

# iniciar o servidor
npm run dev
```

O servidor sobe em `http://localhost:3333`.

## 🧪 Testes

```bash
npm test
```

Os testes e2e usam um banco separado (`db/test.db`, configurado em `.env.test`) e recriam as tabelas antes de cada teste.

## 🗂️ Estrutura

```
daily-diet-api/
├── db/migrations/        # migrations do Knex (users, meals)
├── src/
│   ├── @types/           # tipagens do Knex e do Fastify
│   ├── env/              # validação das variáveis de ambiente (Zod)
│   ├── middlewares/      # checkSessionIdExists
│   ├── routes/           # users, meals, metrics
│   ├── app.ts            # instância do Fastify e registro das rotas
│   ├── database.ts       # configuração do Knex
│   └── server.ts         # sobe o servidor HTTP
├── test/                 # testes e2e (Vitest + Supertest)
└── knexfile.ts
```

---

<p align="center">Feito por <a href="https://github.com/VANESSENCEWEB">VANESSENCEWEB</a> 💚</p>

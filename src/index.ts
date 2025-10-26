import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { agent } from './agents.js'

const app = new Hono()

app.get('/', async (c) => {
  const weather = await agent.invoke({
    messages: [{ role: "user", content: "What's the weather in San Francisco?" }],
  })
  return c.text(JSON.stringify(weather))
})

app.post('/ai/chat', async (c) => {
  const { message } = await c.req.json()
  // Here you would typically call an AI service to get a response
  const aiResponse = `You said: ${message}`
  return c.json({ response: aiResponse })
})

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})

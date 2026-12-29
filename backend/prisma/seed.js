import 'dotenv/config'
import prisma from '../src/config/prisma.js'

/**
 * Illustrative LLM pricing seed data (USD per 1,000,000 tokens).
 *
 * IMPORTANT: These rates are static sample values for TokenPilot development
 * and cost-estimation exercises only — they are NOT live provider API pricing.
 */
const SAMPLE_MODELS = [
  {
    id: 'gpt-4.1-mini',
    name: 'GPT-4.1 mini',
    provider: 'OpenAI',
    tier: 'Balanced',
    description: 'Fast general-purpose model for high-volume workloads.',
    inputPrice: '0.4000',
    outputPrice: '1.6000',
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'OpenAI',
    tier: 'Flagship',
    description: 'Higher-capacity model for complex reasoning and coding.',
    inputPrice: '2.0000',
    outputPrice: '8.0000',
  },
  {
    id: 'claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    tier: 'Flagship',
    description: 'Strong analytical and long-context writing performance.',
    inputPrice: '3.0000',
    outputPrice: '15.0000',
  },
  {
    id: 'claude-3.5-haiku',
    name: 'Claude 3.5 Haiku',
    provider: 'Anthropic',
    tier: 'Lightweight',
    description: 'Low-latency option suited for responsive chat workflows.',
    inputPrice: '0.8000',
    outputPrice: '4.0000',
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'Google',
    tier: 'Lightweight',
    description: 'Low-cost model optimized for speed and classification tasks.',
    inputPrice: '0.1000',
    outputPrice: '0.4000',
  },
]

async function main() {
  console.log('Seeding illustrative AIModel pricing records into MySQL...')

  for (const model of SAMPLE_MODELS) {
    await prisma.aIModel.upsert({
      where: { id: model.id },
      update: {
        name: model.name,
        provider: model.provider,
        tier: model.tier,
        description: model.description,
        inputPrice: model.inputPrice,
        outputPrice: model.outputPrice,
      },
      create: {
        ...model,
        isActive: true,
      },
    })
  }

  const totalCount = await prisma.aIModel.count()
  console.log(
    `Seed complete: upserted ${SAMPLE_MODELS.length} sample models (${totalCount} total records in AIModel).`,
  )
}

main()
  .catch((error) => {
    console.error('Seed failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

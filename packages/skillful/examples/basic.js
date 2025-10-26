import { Skillful } from '../src/index.js'

async function main() {
  console.log('🎯 Skillful - Agent Orchestration Framework\n')

  // Initialize with custom skill paths
  const skillful = new Skillful({
    paths: [
      './examples/skills'  // Our example skills
    ]
  })

  console.log('📂 Initializing and scanning for skills...')
  await skillful.init()

  // Show statistics
  const stats = skillful.stats()
  console.log(`✅ Found ${stats.totalSkills} skills\n`)

  // List all available skills
  console.log('📋 Available Skills:')
  stats.skills.forEach(name => console.log(`   - ${name}`))
  console.log()

  // Discovery: Find relevant skills for a task
  console.log('🔍 Discovery: Finding skills for "review my code"')
  const discovered = skillful.discover('review my code')
  console.log(`   Found ${discovered.length} relevant skill(s):`)
  discovered.forEach(skill => {
    console.log(`   - ${skill.name}`)
    console.log(`     ${skill.description}`)
  })
  console.log()

  // Progressive disclosure: Load only when needed
  console.log('📖 Loading skill content (progressive disclosure)...')
  const codeReviewSkill = await skillful.load('code-review')
  console.log(`   Loaded: ${codeReviewSkill.name}`)
  console.log(`   Content length: ${codeReviewSkill.content.length} chars`)
  console.log(`   Tool restrictions: ${codeReviewSkill.allowedTools ? codeReviewSkill.allowedTools.join(', ') : 'None'}`)
  console.log()

  // Execute a skill with custom executor
  console.log('⚡ Executing skill...')
  const result = await skillful.execute('code-review', {
    data: {
      files: ['example.js'],
      focusAreas: ['security', 'performance']
    },
    executor: async (ctx) => {
      // Custom execution logic
      // In a real scenario, this would call your LLM API with the skill content
      return {
        findings: [
          { level: 'critical', message: 'Example finding' }
        ],
        summary: 'Code review completed'
      }
    }
  })

  console.log('   Result:', JSON.stringify(result, null, 2))
  console.log()

  // Discover and execute in one call
  console.log('🎯 Discover and execute for "investigate this bug"')
  const bugResult = await skillful.discoverAndExecute('investigate this bug', {
    data: {
      error: 'TypeError: Cannot read property of undefined'
    },
    executor: async (ctx) => {
      return {
        rootCause: 'Missing null check',
        solution: 'Add optional chaining'
      }
    }
  })

  console.log('   Result:', JSON.stringify(bugResult, null, 2))
}

main().catch(console.error)

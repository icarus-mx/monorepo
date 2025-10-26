export class SkillExecutor {
  constructor({ toolRegistry = null } = {}) {
    this.toolRegistry = toolRegistry
  }

  /**
   * Execute a skill with the given context
   * Enforces tool restrictions and manages execution lifecycle
   */
  async execute(skill, context = {}) {
    // Ensure skill is loaded
    if (!skill.loaded) {
      await skill.load()
    }

    // Build execution context with tool restrictions
    const executionContext = {
      skill: {
        name: skill.name,
        description: skill.description,
        content: skill.content
      },
      tools: this._buildToolContext(skill),
      data: context.data || {},
      metadata: {
        startTime: Date.now(),
        skillPath: skill.path
      }
    }

    try {
      // Execute with hooks
      if (context.beforeExecute) {
        await context.beforeExecute(executionContext)
      }

      // Main execution - delegated to user-provided executor
      const result = context.executor
        ? await context.executor(executionContext)
        : { success: true, output: skill.content }

      if (context.afterExecute) {
        await context.afterExecute(executionContext, result)
      }

      return {
        success: true,
        skill: skill.name,
        result,
        duration: Date.now() - executionContext.metadata.startTime
      }
    } catch (error) {
      if (context.onError) {
        await context.onError(executionContext, error)
      }

      return {
        success: false,
        skill: skill.name,
        error: error.message,
        duration: Date.now() - executionContext.metadata.startTime
      }
    }
  }

  /**
   * Build tool context with restrictions
   */
  _buildToolContext(skill) {
    if (!skill.allowedTools) {
      // No restrictions - all tools available
      return {
        restricted: false,
        allowed: null,
        available: this.toolRegistry ? this.toolRegistry.list() : []
      }
    }

    // Tool restrictions active
    const allowed = new Set(skill.allowedTools)

    return {
      restricted: true,
      allowed: Array.from(allowed),
      available: this.toolRegistry
        ? this.toolRegistry.list().filter(tool => allowed.has(tool))
        : Array.from(allowed)
    }
  }

  /**
   * Validate if a tool can be used in current execution
   */
  canUseTool(executionContext, toolName) {
    const { tools } = executionContext

    if (!tools.restricted) return true

    return tools.allowed.includes(toolName)
  }

  /**
   * Batch execute multiple skills
   */
  async executeMany(skills, context = {}) {
    const results = []

    for (const skill of skills) {
      const result = await this.execute(skill, context)
      results.push(result)

      // Stop on first failure if configured
      if (!result.success && context.stopOnError) {
        break
      }
    }

    return {
      total: skills.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    }
  }
}

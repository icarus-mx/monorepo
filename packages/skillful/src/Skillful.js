import { SkillRegistry } from './SkillRegistry.js'
import { SkillExecutor } from './SkillExecutor.js'

export class Skillful {
  constructor(options = {}) {
    this.registry = new SkillRegistry()
    this.executor = new SkillExecutor({
      toolRegistry: options.toolRegistry
    })
    this.initialized = false

    // Default paths: user-level and project-level
    this.paths = options.paths || [
      '~/.skillful/skills',
      './.skillful/skills'
    ]
  }

  /**
   * Initialize the framework by scanning all skill directories
   */
  async init() {
    if (this.initialized) return this

    for (const path of this.paths) {
      await this.registry.scan(path)
    }

    this.initialized = true
    return this
  }

  /**
   * Discover skills relevant to a query
   * Token-efficient: only returns metadata
   */
  discover(query = '') {
    this._ensureInitialized()
    return this.registry.discover(query)
  }

  /**
   * Load a skill's full content (progressive disclosure)
   */
  async load(skillName) {
    this._ensureInitialized()
    return await this.registry.load(skillName)
  }

  /**
   * Execute a skill with context
   */
  async execute(skillName, context = {}) {
    this._ensureInitialized()

    const skill = this.registry.get(skillName)
    if (!skill) {
      throw new Error(`Skill '${skillName}' not found`)
    }

    return await this.executor.execute(skill, context)
  }

  /**
   * Discover and execute in one call
   */
  async discoverAndExecute(query, context = {}) {
    const discovered = this.discover(query)

    if (discovered.length === 0) {
      return {
        success: false,
        error: 'No relevant skills found',
        query
      }
    }

    // Execute the most relevant skill
    const topSkill = discovered[0]
    return await this.execute(topSkill.name, context)
  }

  /**
   * Get a skill by name without loading content
   */
  get(skillName) {
    this._ensureInitialized()
    return this.registry.get(skillName)
  }

  /**
   * List all available skills
   */
  list() {
    this._ensureInitialized()
    return this.registry.list()
  }

  /**
   * Get framework statistics
   */
  stats() {
    this._ensureInitialized()
    return this.registry.stats()
  }

  /**
   * Add additional skill directories
   */
  async addPath(path) {
    this.paths.push(path)
    if (this.initialized) {
      await this.registry.scan(path)
    }
    return this
  }

  /**
   * Ensure framework is initialized
   */
  _ensureInitialized() {
    if (!this.initialized) {
      throw new Error('Skillful not initialized. Call .init() first.')
    }
  }
}

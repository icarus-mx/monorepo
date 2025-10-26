import matter from 'gray-matter'
import { readFile } from 'fs/promises'
import { join } from 'path'

export class Skill {
  constructor({ name, description, allowedTools = null, content = '', path = null }) {
    this.name = name
    this.description = description
    this.allowedTools = allowedTools
    this.content = content
    this.path = path
    this.loaded = false
  }

  /**
   * Parse a SKILL.md file and create a Skill instance
   * Only loads metadata by default (progressive disclosure)
   */
  static async fromFile(skillPath, { loadContent = false } = {}) {
    const skillFilePath = join(skillPath, 'SKILL.md')
    const fileContent = await readFile(skillFilePath, 'utf-8')
    const { data, content } = matter(fileContent)

    // Validate required fields
    if (!data.name) {
      throw new Error(`Skill at ${skillPath} missing required 'name' field`)
    }
    if (!data.description) {
      throw new Error(`Skill at ${skillPath} missing required 'description' field`)
    }

    // Validate name format
    if (!/^[a-z0-9-]+$/.test(data.name)) {
      throw new Error(`Skill name '${data.name}' must be lowercase alphanumeric with hyphens only`)
    }
    if (data.name.length > 64) {
      throw new Error(`Skill name '${data.name}' exceeds 64 character limit`)
    }

    // Validate description length
    if (data.description.length > 1024) {
      throw new Error(`Skill description exceeds 1024 character limit`)
    }

    return new Skill({
      name: data.name,
      description: data.description,
      allowedTools: data['allowed-tools'] || null,
      content: loadContent ? content : '',
      path: skillPath
    })
  }

  /**
   * Load the full content of the skill (progressive disclosure)
   */
  async load() {
    if (this.loaded) return this

    const skillFilePath = join(this.path, 'SKILL.md')
    const fileContent = await readFile(skillFilePath, 'utf-8')
    const { content } = matter(fileContent)

    this.content = content
    this.loaded = true
    return this
  }

  /**
   * Get a lightweight representation for discovery
   */
  toDiscovery() {
    return {
      name: this.name,
      description: this.description,
      hasToolRestrictions: this.allowedTools !== null
    }
  }

  /**
   * Get full representation for execution
   */
  toJSON() {
    return {
      name: this.name,
      description: this.description,
      allowedTools: this.allowedTools,
      content: this.content,
      loaded: this.loaded
    }
  }
}

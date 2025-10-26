import { readdir, stat } from 'fs/promises'
import { join } from 'path'
import { homedir } from 'os'
import { Skill } from './Skill.js'

export class SkillRegistry {
  constructor() {
    this.skills = new Map() // name -> Skill instance
    this.sources = [] // paths that have been scanned
  }

  /**
   * Scan a directory for skills and index them
   * Progressive disclosure: only loads metadata, not full content
   */
  async scan(searchPath) {
    // Expand home directory
    const expandedPath = searchPath.replace(/^~/, homedir())

    try {
      const entries = await readdir(expandedPath, { withFileTypes: true })

      for (const entry of entries) {
        if (!entry.isDirectory()) continue

        const skillPath = join(expandedPath, entry.name)
        const skillFilePath = join(skillPath, 'SKILL.md')

        try {
          // Check if SKILL.md exists
          await stat(skillFilePath)

          // Parse skill metadata only (progressive disclosure)
          const skill = await Skill.fromFile(skillPath, { loadContent: false })

          // Check for name conflicts
          if (this.skills.has(skill.name)) {
            console.warn(`Skill name conflict: '${skill.name}' found in multiple locations. Using first occurrence.`)
            continue
          }

          this.skills.set(skill.name, skill)
        } catch (err) {
          // Skip directories without valid SKILL.md
          if (err.code !== 'ENOENT') {
            console.warn(`Failed to load skill from ${skillPath}: ${err.message}`)
          }
        }
      }

      this.sources.push(expandedPath)
    } catch (err) {
      // Path doesn't exist or isn't accessible - that's ok
      if (err.code !== 'ENOENT') {
        console.warn(`Failed to scan directory ${expandedPath}: ${err.message}`)
      }
    }
  }

  /**
   * Discover relevant skills based on intent/query
   * Returns lightweight skill metadata for token efficiency
   */
  discover(query = '') {
    const allSkills = Array.from(this.skills.values())

    if (!query) {
      // Return all skills in discovery format
      return allSkills.map(skill => skill.toDiscovery())
    }

    // Simple relevance scoring based on description matching
    const queryLower = query.toLowerCase()
    const scored = allSkills.map(skill => {
      const descLower = skill.description.toLowerCase()
      const nameLower = skill.name.toLowerCase()

      let score = 0
      if (nameLower.includes(queryLower)) score += 10
      if (descLower.includes(queryLower)) score += 5

      // Word matching for better relevance
      const queryWords = queryLower.split(/\s+/)
      queryWords.forEach(word => {
        if (descLower.includes(word)) score += 1
      })

      return { skill, score }
    })

    return scored
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ skill }) => skill.toDiscovery())
  }

  /**
   * Get a skill by name
   */
  get(name) {
    return this.skills.get(name)
  }

  /**
   * Load full content for a skill
   */
  async load(name) {
    const skill = this.skills.get(name)
    if (!skill) {
      throw new Error(`Skill '${name}' not found in registry`)
    }

    await skill.load()
    return skill
  }

  /**
   * Get all registered skill names
   */
  list() {
    return Array.from(this.skills.keys())
  }

  /**
   * Get registry statistics
   */
  stats() {
    return {
      totalSkills: this.skills.size,
      sources: this.sources,
      skills: this.list()
    }
  }
}

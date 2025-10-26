---
name: code-review
description: Performs comprehensive code review including style, best practices, security vulnerabilities, and performance issues. Use this when asked to review, audit, or analyze code quality.
allowed-tools:
  - read-file
  - grep
  - analyze
---

# Code Review Skill

This skill performs comprehensive code reviews by analyzing:

1. **Code Style & Readability**
   - Naming conventions
   - Code organization
   - Comment quality

2. **Best Practices**
   - Design patterns usage
   - SOLID principles
   - DRY violations

3. **Security**
   - Input validation
   - SQL injection risks
   - XSS vulnerabilities
   - Authentication/Authorization issues

4. **Performance**
   - Algorithmic complexity
   - Memory leaks
   - Unnecessary computations

5. **Maintainability**
   - Code complexity
   - Test coverage
   - Documentation

## Output Format

Provide findings in priority order:
- 🔴 Critical: Security vulnerabilities, major bugs
- 🟡 Important: Performance issues, bad practices
- 🟢 Minor: Style improvements, optimizations

## Example Usage

When reviewing code, focus on actionable feedback with specific line references and improvement suggestions.

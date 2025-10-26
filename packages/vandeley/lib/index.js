import { readdir, mkdir } from 'node:fs/promises';
import { join, basename, extname, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

/**
 * Find all .mmd files in a directory
 */
async function findMmdFiles(dir) {
  try {
    const files = await readdir(dir);
    return files
      .filter(file => extname(file) === '.mmd')
      .map(file => join(dir, file));
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Input directory not found: ${dir}`);
    }
    throw error;
  }
}

/**
 * Convert a single .mmd file to .pdf
 */
async function convertFile(inputPath, outputPath) {
  const mmdc = 'npx -p @mermaid-js/mermaid-cli mmdc';
  const cmd = `${mmdc} -i "${inputPath}" -o "${outputPath}" -b transparent`;

  try {
    await execAsync(cmd, { timeout: 60000 });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Main conversion function
 */
export async function convertDiagrams(inputDir, outputDir) {
  console.log('\n╭─────────────────────────────────────────╮');
  console.log('│  🎨 Vandeley Diagram Converter         │');
  console.log('╰─────────────────────────────────────────╯\n');

  console.log(`📂 Input:  ${inputDir}`);
  console.log(`📁 Output: ${outputDir}\n`);

  // Find all .mmd files
  const mmdFiles = await findMmdFiles(inputDir);

  if (mmdFiles.length === 0) {
    console.log('⚠️  No .mmd files found in input directory');
    return;
  }

  console.log(`📄 Found ${mmdFiles.length} diagram(s)\n`);

  // Create output directory if it doesn't exist
  if (!existsSync(outputDir)) {
    await mkdir(outputDir, { recursive: true });
    console.log(`✨ Created output directory: ${outputDir}\n`);
  }

  // Convert each file
  let converted = 0;
  let failed = 0;

  for (const mmdFile of mmdFiles) {
    const filename = basename(mmdFile, '.mmd');
    const outputFile = join(outputDir, `${filename}.pdf`);

    process.stdout.write(`⚙️  Converting ${filename}.mmd ... `);

    const result = await convertFile(mmdFile, outputFile);

    if (result.success) {
      console.log('✅');
      converted++;
    } else {
      console.log('❌');
      console.log(`   Error: ${result.error}`);
      failed++;
    }
  }

  // Summary
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`✅ Converted: ${converted}`);
  if (failed > 0) {
    console.log(`❌ Failed:    ${failed}`);
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (failed > 0) {
    throw new Error(`Failed to convert ${failed} diagram(s)`);
  }
}

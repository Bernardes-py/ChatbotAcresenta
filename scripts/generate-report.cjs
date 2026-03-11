const fs = require('fs')
const path = require('path')

const jsonPath = path.join(__dirname, '..', 'reports', 'jest-results.json')
const outPath = path.join(__dirname, '..', 'reports', 'TEST-REPORT.md')

function main() {
  if (!fs.existsSync(jsonPath)) {
    console.log('jest results not found')
    process.exit(0)
  }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
  const total = data.numTotalTests
  const passed = data.numPassedTests
  const failed = data.numFailedTests
  const lines = []
  lines.push('# Relatório de Casos de Teste')
  lines.push('')
  lines.push(`- Total: ${total}`)
  lines.push(`- Aprovados: ${passed}`)
  lines.push(`- Reprovados: ${failed}`)
  fs.mkdirSync(path.join(__dirname, '..', 'reports'), { recursive: true })
  fs.writeFileSync(outPath, lines.join('\n'))
}

main()

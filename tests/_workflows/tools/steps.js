const fs = require('fs')
const { env } = process
const write = (name, text) => fs.appendFileSync(env[name], `${text}\n`)

if (!env.STATE_phase) {
  console.log(`before all steps ${env.INPUT_FIRST_VALUE}`)
  write('GITHUB_STATE', 'phase=main')
} else if (env.STATE_phase === 'main') {
  console.log(`main ${env.INPUT_FIRST_VALUE} ${env.INPUT_SECOND} ${env.EXTRA}`)
  console.log(`from ${env.GITHUB_ACTION_REPOSITORY} ${env.GITHUB_ACTION_REF}`)
  write('GITHUB_STATE', 'phase=post')
  write('GITHUB_OUTPUT', 'sum=3')
  write('GITHUB_ENV', 'FROM_ACTION=yes')
} else {
  console.log(`after all steps ${env.INPUT_FIRST_VALUE} ${env.EXTRA}`)
}

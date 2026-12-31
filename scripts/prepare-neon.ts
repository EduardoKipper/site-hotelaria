// Prepara o banco do Neon: tabelas, conteúdo inicial e acesso ao admin. Pode rodar de novo sem perder nada.
import { exampleContent } from '../db/example/index.ts'
import { saveAdmin } from '../server/auth.ts'
import { openNeonDatabase } from '../server/neon-database.ts'
import { prepareDatabase } from '../server/setup.ts'
import { askAccount, runScript } from './ask-account.ts'

async function run() {
  try {
    process.loadEnvFile('.env')
  } catch {
    // Sem o arquivo, a mensagem abaixo explica o que falta.
  }
  const address = process.env.DATABASE_URL
  if (!address || address.includes('usuario:senha')) {
    throw new Error('Cole a conexão do Neon no arquivo .env, na linha DATABASE_URL. O modelo está em .env.example.')
  }
  const query = openNeonDatabase(address)
  console.log('Preparando o banco...')
  await prepareDatabase(exampleContent, query)
  console.log('Banco pronto.\n')

  console.log('Acesso ao admin. Use um e-mail que já existe para trocar a senha dele.')
  await saveAdmin(await askAccount(), query)
  console.log('\nAcesso pronto.')
}

await runScript(run)

// Prepara o banco do Neon: tabelas, conteúdo inicial e acesso ao admin. Pode rodar de novo sem perder nada.
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { exampleContent } from '../db/example/index.ts'
import { checkAccount, saveAdmin } from '../server/auth.ts'
import { openNeonDatabase } from '../server/neon-database.ts'
import { prepareDatabase } from '../server/setup.ts'

let hidden = false
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk)
    done()
  },
})
const terminal = createInterface({ input: process.stdin, output, terminal: true })

async function askPassword(question: string) {
  process.stdout.write(question)
  hidden = true
  const answer = await terminal.question('')
  hidden = false
  process.stdout.write('\n')
  return answer
}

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
  const name = await terminal.question('Seu nome: ')
  const email = await terminal.question('E-mail: ')
  const password = await askPassword('Senha (não aparece enquanto você digita): ')
  if ((await askPassword('Repita a senha: ')) !== password) throw new Error('As senhas não são iguais. Rode de novo.')
  const { account, errors } = checkAccount({ name, email, password })
  if (Object.keys(errors).length > 0) throw new Error(Object.values(errors).join('\n'))
  await saveAdmin(account, query)
  console.log('\nAcesso pronto.')
}

try {
  await run()
} catch (error) {
  console.error(`\n${error instanceof Error ? error.message : 'Algo deu errado.'}`)
  process.exitCode = 1
} finally {
  terminal.close()
}

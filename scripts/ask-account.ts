import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { checkAccount } from '../server/auth.ts'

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

/** Pergunta nome, e-mail e senha no terminal. A senha não aparece na tela. */
export async function askAccount() {
  const name = await terminal.question('Seu nome: ')
  const email = await terminal.question('E-mail: ')
  const password = await askPassword('Senha (não aparece enquanto você digita): ')
  if ((await askPassword('Repita a senha: ')) !== password) throw new Error('As senhas não são iguais. Rode de novo.')
  const { account, errors } = checkAccount({ name, email, password })
  if (Object.keys(errors).length > 0) throw new Error(Object.values(errors).join('\n'))
  return account
}

/** Roda o comando, mostra só a mensagem se algo falhar e libera o terminal no fim. */
export async function runScript(run: () => Promise<void>) {
  try {
    await run()
  } catch (error) {
    console.error(`\n${error instanceof Error ? error.message : 'Algo deu errado.'}`)
    process.exitCode = 1
  } finally {
    terminal.close()
  }
}

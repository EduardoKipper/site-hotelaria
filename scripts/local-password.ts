// Troca a senha do admin só no banco deste computador (.data). Nunca usa a conexão do Neon.
import { exampleContent } from '../db/example/index.ts'
import { saveAdmin } from '../server/auth.ts'
import { openLocalDatabase } from '../server/local-database.ts'
import { askAccount, runScript } from './ask-account.ts'

const folder = process.argv[2] ?? '.data/postgres'

/** Dois programas não podem abrir o mesmo banco local ao mesmo tempo. */
async function siteIsRunning() {
  const answers = await Promise.all(
    [5173, 5174, 4173].map((port) =>
      fetch(`http://localhost:${port}/api/admin/sessao`, { signal: AbortSignal.timeout(3000) }).then(
        async (response) => 'setup' in ((await response.json()) as object),
        () => false,
      ).catch(() => false),
    ),
  )
  return answers.includes(true)
}

await runScript(async () => {
  if (await siteIsRunning()) {
    throw new Error('O site local está aberto. Feche com Ctrl+C no terminal do "npm run dev" e rode este comando de novo.')
  }
  const { database, query } = await openLocalDatabase(exampleContent, folder)
  try {
    const { rows } = await query('select email from admins order by created_at', [])
    console.log('Banco deste computador. O site publicado não muda.')
    if (rows.length > 0) console.log(`Acessos que já existem: ${rows.map((row) => row.email).join(', ')}`)
    console.log('Use um desses e-mails para trocar a senha dele, ou outro para criar um acesso.\n')
    await saveAdmin(await askAccount(), query)
    console.log('\nSenha pronta. Rode "npm run dev" e entre em http://localhost:5173/admin')
  } finally {
    await database.close()
  }
})

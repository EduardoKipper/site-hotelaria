import { useState } from 'react'
import { MIN_PASSWORD } from '../../shared/check-content.ts'
import { AdminPage } from './AdminPage.tsx'
import { api } from './api.ts'
import { EditForm } from './EditForm.tsx'
import { TextField } from './fields.tsx'

export function Password() {
  const [done, setDone] = useState(false)

  return (
    <AdminPage title="Trocar senha">
      {done ? (
        <p role="status">Senha trocada. Os outros aparelhos vão precisar entrar de novo.</p>
      ) : (
        <EditForm
          initial={{ current: '', password: '' }}
          submitLabel="Trocar senha"
          save={async (draft) => {
            await api('PUT', 'senha', draft)
          }}
          onSaved={() => setDone(true)}
        >
          {(draft, change, errors) => (
            <>
              <TextField
                label="Senha atual"
                type="password"
                autoComplete="current-password"
                value={draft.current}
                error={errors.current}
                onChange={(current) => change({ current })}
              />
              <TextField
                label="Senha nova"
                type="password"
                autoComplete="new-password"
                hint={`Pelo menos ${MIN_PASSWORD} caracteres.`}
                value={draft.password}
                error={errors.password}
                onChange={(password) => change({ password })}
              />
            </>
          )}
        </EditForm>
      )}
    </AdminPage>
  )
}

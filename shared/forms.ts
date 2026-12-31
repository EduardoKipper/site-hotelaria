// Regras dos formulários, usadas no site e no servidor.

export const MAX_RESUME_BYTES = 2 * 1024 * 1024

export const areas = [
  'Recepção',
  'Governança',
  'Cozinha e restaurante',
  'Manutenção',
  'Eventos',
  'Administrativo',
  'Outra',
]

export const partnerTypes = ['Fornecedor', 'Agência de turismo', 'Outro']

export const eventTypes = [
  'Reunião ou treinamento',
  'Congresso ou convenção',
  'Casamento',
  'Aniversário ou festa',
  'Outro',
]

export type Values = Record<string, string>
export type Errors = Record<string, string>

const limits: Record<string, number> = {
  name: 120,
  company: 120,
  email: 200,
  phone: 30,
  hotel: 120,
  area: 60,
  type: 60,
  message: 2000,
  resumeName: 200,
  destination: 120,
  schedule: 100,
}

function check(values: Values, required: Record<string, string>): Errors {
  const errors: Errors = {}
  for (const [field, message] of Object.entries(required)) {
    if (!values[field]?.trim()) errors[field] = message
  }
  for (const [field, limit] of Object.entries(limits)) {
    if ((values[field]?.length ?? 0) > limit) errors[field] = `Use no máximo ${limit} caracteres.`
  }
  if (values.email && !errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Confira o e-mail. Exemplo: nome@email.com'
  }
  if (values.phone && !errors.phone) {
    const digits = values.phone.replace(/\D/g, '').length
    if (digits < 10 || digits > 13) errors.phone = 'Informe o telefone com DDD.'
  }
  if (values.consent !== 'yes') errors.consent = 'Marque para podermos guardar e usar seus dados.'
  return errors
}

export function checkApplication(values: Values): Errors {
  const errors = check(values, {
    name: 'Informe seu nome.',
    email: 'Informe seu e-mail.',
    phone: 'Informe seu telefone.',
    area: 'Escolha uma área.',
    resume: 'Anexe seu currículo em PDF.',
  })
  if (!errors.area && !areas.includes(values.area)) errors.area = 'Escolha uma área da lista.'
  return errors
}

export function checkPartner(values: Values): Errors {
  const errors = check(values, {
    company: 'Informe o nome da empresa.',
    type: 'Escolha o tipo de parceria.',
    name: 'Informe seu nome.',
    email: 'Informe seu e-mail.',
    phone: 'Informe seu telefone.',
    message: 'Conte o que sua empresa oferece.',
  })
  if (!errors.type && !partnerTypes.includes(values.type)) errors.type = 'Escolha um tipo da lista.'
  return errors
}

function isDate(value: string) {
  const date = new Date(`${value}T00:00Z`)
  return /^20\d\d-\d\d-\d\d$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function checkEventRequest(values: Values): Errors {
  const errors = check(values, {
    name: 'Informe seu nome.',
    email: 'Informe seu e-mail.',
    phone: 'Informe seu telefone.',
  })
  for (const field of ['startDate', 'endDate']) {
    if (values[field] && !isDate(values[field])) errors[field] = 'Confira a data.'
  }
  if (!errors.startDate && !errors.endDate && values.startDate && values.endDate && values.endDate < values.startDate) {
    errors.endDate = 'Escolha a data de início ou uma depois dela.'
  }
  if (values.type && !eventTypes.includes(values.type)) errors.type = 'Escolha um tipo da lista.'
  if (values.guests?.trim() && !/^[1-9]\d{0,4}$/.test(values.guests.trim())) {
    errors.guests = 'Use só números, até 99999.'
  }
  return errors
}

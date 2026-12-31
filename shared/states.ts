export const stateNames: Record<string, string> = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal',
  ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul',
  MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí',
  RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima',
  SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins',
}

export const regions: { name: string; states: string[] }[] = [
  { name: 'Sul', states: ['RS', 'SC', 'PR'] },
  { name: 'Sudeste', states: ['SP', 'RJ', 'MG', 'ES'] },
  { name: 'Nordeste', states: ['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA'] },
  { name: 'Centro-Oeste', states: ['GO', 'MT', 'MS', 'DF'] },
  { name: 'Norte', states: ['PA', 'AM', 'TO', 'AC', 'RO', 'RR', 'AP'] },
]

export const stateName = (code: string) => stateNames[code] ?? code

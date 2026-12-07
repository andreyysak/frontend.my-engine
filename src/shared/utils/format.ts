const NUMBER_LOCALE = 'uk-UA'
const DATE_LOCALE = 'en'

export const formatNumber = (value: number, maximumFractionDigits = 0) =>
  value.toLocaleString(NUMBER_LOCALE, { maximumFractionDigits })

export const formatCurrency = (value: number) => `${formatNumber(value)} ₴`

const toDate = (date: string) => new Date(`${date}T00:00:00`)

export const formatShortDate = (date: string) =>
  toDate(date).toLocaleString(DATE_LOCALE, { day: 'numeric', month: 'short' })

export const formatDate = (date: string) =>
  toDate(date).toLocaleString(DATE_LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })

export const toIsoDate = (date: Date = new Date()) => {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

const STEP_MULTIPLIERS = [1, 2, 2.5, 5, 10]

export const getNiceStep = (range: number, ticks: number) => {
  if (range <= 0) return 1
  const raw = range / ticks
  const power = 10 ** Math.floor(Math.log10(raw))
  return STEP_MULTIPLIERS.map((multiplier) => multiplier * power).find((step) => step >= raw) ?? raw
}

export interface ChartScale {
  min: number
  max: number
  ticks: number[]
}

export const getValueScale = (values: number[], ticks: number, fromZero = false): ChartScale => {
  if (values.length === 0) return { min: 0, max: ticks, ticks: [] }
  const low = fromZero ? Math.min(0, ...values) : Math.min(...values)
  const high = Math.max(...values)
  const span = high - low || Math.abs(high) || 1
  let step = getNiceStep(span, ticks)
  let min = Math.floor(low / step) * step
  while (min + step * ticks < high) {
    step = getNiceStep(step * ticks * 1.01, ticks)
    min = Math.floor(low / step) * step
  }
  if (high === low && !fromZero) min -= step * Math.floor(ticks / 2)
  const max = min + step * ticks
  return {
    min,
    max,
    ticks: Array.from({ length: ticks + 1 }, (_, index) => max - step * index),
  }
}

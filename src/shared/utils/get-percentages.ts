export const getPercentages = (values: number[]) => {
  const total = values.reduce((sum, value) => sum + value, 0)
  if (total <= 0) return values.map(() => 0)

  const exact = values.map((value) => (value / total) * 100)
  const floored = exact.map(Math.floor)
  let rest = 100 - floored.reduce((sum, value) => sum + value, 0)

  exact
    .map((value, index) => ({ index, remainder: value - floored[index] }))
    .sort((a, b) => b.remainder - a.remainder)
    .forEach(({ index }) => {
      if (rest > 0) {
        floored[index] += 1
        rest -= 1
      }
    })

  return floored
}

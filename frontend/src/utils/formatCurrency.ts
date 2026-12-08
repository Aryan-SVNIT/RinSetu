const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const compactInrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatIndianCurrency(amountInr: number): string {
  return inrFormatter.format(amountInr)
}

export function formatCompactIndianCurrency(amountInr: number): string {
  return compactInrFormatter.format(amountInr)
}

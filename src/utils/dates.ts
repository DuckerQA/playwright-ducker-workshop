// YYYY-MM-DD, `days` from today (UTC, like the shop)
export const isoDateFromToday = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)

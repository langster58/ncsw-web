import { fetchPackagesForVehicle, type PackageSummary, type Vehicle } from '@/lib/packages'
import { SYSTEM_COPY } from '@/lib/systems'

export const installedPrice = (p: PackageSummary) => Number(p.price_installed ?? p.price_total ?? Infinity)

/** The systems that fit this car, each with its cheapest version, cheapest system first. */
export async function systemsForVehicle(vehicle: Vehicle) {
  const packages = vehicle.substage_not_offered ? [] : await fetchPackagesForVehicle(vehicle)
  const bySystem = new Map<number, PackageSummary[]>()
  for (const p of packages) {
    if (p.system == null) continue
    bySystem.set(p.system, [...(bySystem.get(p.system) ?? []), p])
  }
  return [...bySystem.entries()]
    .map(([system, list]) => ({
      system,
      list,
      cheapest: list.reduce((a, b) => (installedPrice(b) < installedPrice(a) ? b : a)),
    }))
    .sort((a, b) => installedPrice(a.cheapest) - installedPrice(b.cheapest))
}

/** The same list as picker choices: id, customer name, installed price. */
export function systemChoices(cards: Awaited<ReturnType<typeof systemsForVehicle>>) {
  return cards
    .filter((c) => Number.isFinite(installedPrice(c.cheapest)))
    .map((c) => ({
      id: String(c.system),
      name: SYSTEM_COPY[c.system]?.name ?? `System ${c.system}`,
      price: installedPrice(c.cheapest),
    }))
}

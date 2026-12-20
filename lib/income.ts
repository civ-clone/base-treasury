import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import { IMaintenanceYield } from './collect';
import { IncomePart } from '@civ-clone/core-treasury/Rules/Income';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * An `Income` effect for what `collectYields` collects: the `income` of its player's cities' `YieldType` yields, and the
 *  `upkeep` their `MaintenanceType` ones pay, for a `YieldType` treasury. Where paying upkeep overdraws the treasury,
 *  collection sells the improvement instead, which this can't foresee. `collects` says whether a player's are collected
 *  at all, which a rule set's `ProcessYield` rule must also ask, so both say the same.
 */
export const cityIncome =
  (
    YieldType: typeof Yield,
    MaintenanceType: abstract new (...args: any[]) => IMaintenanceYield,
    cityRegistry: CityRegistry = cityRegistryInstance,
    collects: (player: Player) => boolean = () => true
  ): ((treasury: PlayerTreasury) => IncomePart[]) =>
  (treasury: PlayerTreasury): IncomePart[] => {
    // Only into a treasury of exactly that yield, as `collectYields` pays (`getByPlayerAndType`).
    if (treasury.yield() !== YieldType || !collects(treasury.player())) {
      return [];
    }

    const yields = cityRegistry
        .getByPlayer(treasury.player())
        .flatMap((city) => city.yields())
        .filter((cityYield) => cityYield instanceof YieldType),
      total = (some: Yield[]): number =>
        some.reduce((sum, cityYield) => sum + cityYield.value(), 0);

    return [
      {
        source: 'income',
        value: total(
          yields.filter((cityYield) => !(cityYield instanceof MaintenanceType))
        ),
      },
      {
        source: 'upkeep',
        value: total(
          yields.filter((cityYield) => cityYield instanceof MaintenanceType)
        ),
      },
    ];
  };

export default cityIncome;

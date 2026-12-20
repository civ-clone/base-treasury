import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Yield from '@civ-clone/core-yield/Yield';
import { cityIncome } from '../lib/income';
import { expect } from 'chai';

class Upkeep extends Gold {
  cityImprovement(): CityImprovement | null {
    return null;
  }
}
class Research extends Yield {}

describe('cityIncome', (): void => {
  const player = new Player(),
    other = new Player(),
    city = (owner: Player, ...yields: Yield[]): City =>
      ({ player: () => owner, yields: () => yields } as unknown as City),
    cities = {
      getByPlayer: (owner: Player): City[] =>
        [
          city(player, new Gold(10), new Upkeep(-3), new Research(8)),
          city(player, new Gold(4)),
          city(other, new Gold(100)),
        ].filter((one) => one.player() === owner),
    } as unknown as CityRegistry;

  it("counts a player's cities' income and upkeep apart, for a treasury of that yield", (): void => {
    expect(
      cityIncome(Gold, Upkeep, cities)(new PlayerTreasury(player, Gold))
    ).eql([
      { source: 'income', value: 14 },
      { source: 'upkeep', value: -3 },
    ]);
    expect(
      cityIncome(Gold, Upkeep, cities)(new PlayerTreasury(player, Research))
    ).eql([]);
  });

  it('counts none where they are not collected', (): void => {
    expect(
      cityIncome(
        Gold,
        Upkeep,
        cities,
        (owner) => owner !== player
      )(new PlayerTreasury(player, Gold))
    ).eql([]);
  });
});

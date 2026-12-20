"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityIncome = void 0;
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
/**
 * An `Income` effect for what `collectYields` collects: the `income` of its player's cities' `YieldType` yields, and the
 *  `upkeep` their `MaintenanceType` ones pay, for a `YieldType` treasury. `collects` says whether a player's are collected
 *  at all, which a rule set's `ProcessYield` rule must also ask, so both say the same.
 */
const cityIncome = (YieldType, MaintenanceType, cityRegistry = CityRegistry_1.instance, collects = () => true) => (treasury) => {
    const Type = treasury.yield();
    if ((Type !== YieldType && !(Type.prototype instanceof YieldType)) ||
        !collects(treasury.player())) {
        return [];
    }
    const yields = cityRegistry
        .getByPlayer(treasury.player())
        .flatMap((city) => city.yields())
        .filter((cityYield) => cityYield instanceof YieldType), total = (some) => some.reduce((sum, cityYield) => sum + cityYield.value(), 0);
    return [
        {
            source: 'income',
            value: total(yields.filter((cityYield) => !(cityYield instanceof MaintenanceType))),
        },
        {
            source: 'upkeep',
            value: total(yields.filter((cityYield) => cityYield instanceof MaintenanceType)),
        },
    ];
};
exports.cityIncome = cityIncome;
exports.default = exports.cityIncome;
//# sourceMappingURL=income.js.map
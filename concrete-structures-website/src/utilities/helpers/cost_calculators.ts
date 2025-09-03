/**
 * See the 'calculatiopns' section of the excel
 * Calculates the unit cost based on the input values and returns the maximum of the unit or minimum cost
*/

/**
 * Calculations involving the total perimiter - slab formwork, footings steel - trench mesh (Will be changed when calculations updated)
 * @param total_perimiter Gotten from CostAnalysis inputs
 * @param costs List with the first option as the cost per unit and the second as the minimum cost
 * @returns The maximum out of the calculated unit cost and the minimum cost
 */
export function perimiter_calculation(total_perimiter: number, costs: [number, number]): number {
    const unit_cost = (total_perimiter / 1000) * costs[0];
    return Math.max(unit_cost, costs[1]);
}

/**
 * Calculations involving the total area: poly liner, slab steel - square mesh, slab steel - bar chairs,
 * slab concrete finish, slab concrete colour
 * @param total_area Gotten from CostAnalysis inputs
 * @param costs List with the first option as the cost per unit and the second as the minimum cost
 * @returns The maximum out of the calculated unit cost and the minimum cost
 */
export function area_calculation(total_area: number, costs: [number, number]): number {
    const unit_cost = (total_area / (1000 ** 2)) * costs[0];
    return Math.max(unit_cost, costs[1]);
}

/**
 * Calculations involving pump hiring: slab - concrete pump, footings - concrete pump
 * @param costs List with the first option as the hire cost and the second as the minimum cost
 * @returns The maximum of the hire and minimum cost
 */
export function pump_calculations(costs: [number, number], footings_required: boolean): number {
    if (!footings_required) return 0;
    return Math.max(costs[0], costs[1]);
}

/**
 * Calculations involving total volume: slab concrete supply & fix
 * @param total_volume Gotten from CostAnalysis inputs
 * @param costs List with the first option as the cost per unit and the second as the minimum cost
 * @returns The maximum out of the calculated unit cost and the minimum cost
 */
export function volume_calculation(total_volume: number, costs: [number, number]): number {
    const unit_cost = (total_volume / (1000 ** 3)) * costs[0];
    return Math.max(unit_cost, costs[1]);
}

/**
 * Special calculation for footings formwork - will be updated if an updated calculation is provided
 * @param total_perimiter Gotten from CostAnalysis inputs
 * @param costs List with the first option as the cost per unit and the second as the minimum cost
 * @returns The maximum out of the calculated unit cost and the minimum cost
 */
export function footings_formwork_calculation(total_perimiter: number, costs: [number, number], footings_required: boolean): number {
    if (!footings_required) return 0;
    const unit_cost = (total_perimiter / 1000) * 2 * costs[0];
    return Math.max(unit_cost, costs[1]);
}

/**
 * Special calculation for footings steel - bar chairs
 * @param total_area Gotten from CostAnalysis inputs
 * @param footing_width Gotten from Garage_Slab_commercial inputs parsed through Project_Costs
 * @param costs List with the first option as the cost per unit and the second as the minimum cost
 * @returns The maximum out of the calculated unit cost and the minimum cost
 */
export function footings_steel_bar_chairs(total_area: number, footing_width: number, costs: [number, number], footings_required: boolean): number {
    if (!footings_required) return 0;
    const unit_cost = ((total_area / footing_width) / (1000 ** 2)) * costs[0];
    return Math.max(unit_cost, costs[1]);
}

/**
 * Special calculations for footings concrete supply & fix
 * @param total_perimiter Gotten from CostAnalsysis inputs
 * @param footing_width Gotten from Garage_Slab_commercial inputs parsed through Project_Costs
 * @param footing_depth Gotten from Garage_Slab_commercial inputs parsed through Project_Costs
 * @param costs List with the first option as the cost per unit and the second as the minimum cost
 * @returns 
 */
export function footings_concrete(total_perimiter: number, footing_width: number, footing_depth: number, costs: [number, number], footings_required: boolean): number {
    if (!footings_required) return 0;
    const unit_cost = ((total_perimiter * footing_depth * footing_width) / (1000 ** 3)) * costs[0];
    return Math.max(unit_cost, costs[1]);
}

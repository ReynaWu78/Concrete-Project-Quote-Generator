import { project_costs } from "../temp_data_files/project_costs";

type CostValue = [number, number];

/**
 * Represents the Project costs (supply &/or fix) of the part of the excel
 */
export default class Project_costs {
    private formwork: CostValue;
    private poly_liner: CostValue;
    private slab_steel: CostValue;
    private footing_steel: CostValue;
    private bar_chairs: CostValue;
    private slab_concrete: CostValue;
    private slab_concrete_pump: CostValue;
    private footings_concrete: CostValue;
    private footings_concrete_pump: CostValue;
    private slab_coloured_concrete: CostValue;
    private slab_concrete_finished: [number, number];
    private SETTING_COST_TYPES: Record<string, (unit: number, minimum: number) => void> = {
        FORMWORK: (unit:number , minimum: number) => this.setter(unit, minimum, this.formwork),
        POLY_LINER: (unit: number, minimum: number) => this.setter(unit, minimum, this.poly_liner),
        BAR_CHAIRS: (unit: number, minimum: number) => this.setter(unit, minimum, this.bar_chairs),
        FOOTING_STEEL: (unit: number, minimum: number) => this.setter(unit, minimum, this.footing_steel),
        SLAB_CONCRETE: (unit: number, minimum: number) => this.setter(unit, minimum, this.slab_concrete),
        SLAB_CONCRETE_PUMP: (unit: number, minimum: number) => this.setter(unit, minimum, this.slab_concrete_pump),
        SLAB_STEEL: (unit: number, minimum: number) => this.setter(unit, minimum, this.slab_steel),
        FOOTINGS_CONCRETE: (unit: number, minimum: number) => this.setter(unit, minimum, this.footings_concrete),
        FOOTING_CONCRETE_PUMP: (unit: number, minimum: number) => this.setter(unit, minimum, this.footings_concrete_pump),
        SLAB_COLOURED_CONCRETE: (unit: number, minimum: number) => this.setter(unit, minimum, this.slab_coloured_concrete),
        SLAB_CONCRETE_FINISH: (unit: number, minimum: number) => this.setter(unit, minimum, this.slab_concrete_finished)
    };

    // Default RenoPilot values
    public constructor() {
        this.formwork = project_costs["formwork"] as [number, number];
        this.poly_liner = project_costs["10mm Poly liner"] as [number, number];
        this.slab_steel = project_costs["square mesh"] as [number, number];
        this.footing_steel = project_costs["trench mesh"] as [number, number];
        this.bar_chairs = project_costs["bar chairs"] as [number, number];
        this.slab_concrete = project_costs["concrete slab"] as [number, number];
        this.slab_concrete_pump = project_costs["slab - concrete pump"] as [number, number];
        this.footings_concrete = project_costs["footings concrete"] as [number, number];
        this.footings_concrete_pump = project_costs["footings - concrete pump"] as [number, number];
        this.slab_coloured_concrete = project_costs["slab - concrete coloured"] as [number, number];
        this.slab_concrete_finished = (project_costs["slab - concrete finished"] as Record<string, [number, number]>)["trowelled"];
    }

    /**
     * Changes the cost per unit or the minimum cost for a particular type
     * @param cost_type From: FORMWORK, POLY_LINER, BAR_CHAIRS, FOOTING_STEEL, SLAB_CONCRETE, SLAB_CONCRETE_PUMP, SLAB_STEEL, FOOTINGS_CONCRETE, FOOTING_CONCRETE_PUMP, SLAB_COLOURED_CONCRETE, SLAB_CONCRETE_FINISH
     * @param unit cost per unit, if unchanged enter 0
     * @param minimum minimum cost, if unchanged enter 0
     */
    public set_unit_minimum_cost(cost_type: string, unit: number, minimum: number): void {
        this.SETTING_COST_TYPES[cost_type](unit, minimum);
    }

    /**
     * For when poly liner is not required and changing the specs
     * @param required Poly liner required
     * @param amount Amount of poly liner - only accepts 15 right now
     */
    public update_poly_liner(required: boolean, amount: number): void {
        this.requirer(required, this.poly_liner);
        
        if (amount == 15) {
            this.poly_liner = project_costs["15mm Poly liner"] as [number, number];
        }
    }

    /**
     * For when steel is not required in the slab, removing slab steel and bar chairs from the cost
     * @param required Slab steel required or not
     */
    public slab_steel_required(required: boolean): void {
        this.requirer(required, this.slab_steel);
        this.requirer(required, this.bar_chairs)
    }

    /**
     * For when footings are not required, removing footings concrete and footing steel from the cost
     * @param required Footings required or not
     */
    public footings_required(required: boolean): void {
        this.requirer(required, this.footings_concrete);
        this.requirer(required, this.footing_steel);
        this.requirer(required, this.footings_concrete_pump);
    }

    /**
     * For when footings steel are not required, removing footing steel from the cost
     * @param required Footings steel required or not
     */
    public footings_steel_required(required: boolean): void {
        this.requirer(required, this.footing_steel);
    }

    /**
     * For when coloured concrete is not required, removing coloured concrete from the cost
     * @param required Coloured concrete required or not
     */
    public update_slab_coloured_concrete(required: boolean): void {
        this.requirer(required, this.slab_coloured_concrete);
    }

    /**
     * Changes the finish of the concrete from the default value
     * @param update From: trowelled, brushed, stamped, exposed aggregate
     */
    public update_slab_concrete_finish(update: string): void {
        this.slab_concrete_finished = (project_costs["slab - concrete finished"] as Record<string, [number, number]>)[update];
    }

    /**
     * For when a slab concrete pump is not required, removing slab concrete pump from the cost
     * @param required Slab concrete pump required or not
     */
    public update_slab_concrete_pump(required: boolean): void {
        this.requirer(required, this.slab_concrete_pump);
    }

    /**
     * For when a footing concrete pump is not required, removing footing concrete pump from the cost
     * @param required footing concrete pump required or not
     */
    public update_footing_concrete_pump(required: boolean): void {
        this.requirer(required, this.footings_concrete_pump);
    }

    /**
     * If something is not required, set its cost to zero
     * @param required New value of required
     * @param value Items cost to be updated
     */
    private requirer(required: boolean, value: CostValue): void {
        if (!required) {
            value[0] = 0;
            value[1] = 0;
        } 
    }

    /**
     * Updates the cost per unit and the minimum cost for a specific type
     * @param unit new cost per unit
     * @param minimum new minimum cost
     * @param value value to be updated from the variables
     */
    private setter(unit: number, minimum: number, value: CostValue): void {
        const u = Number(unit);
        const m = Number(minimum)
        if (unit > 0 && value[0] != 0) {
            value[0] = u;
        }

        if (minimum > 0 && value[1] != 0) {
            value[1] = m;
        }
    }

    public get_formwork(): CostValue {
        return this.formwork;
    }

    public get_poly_liner(): CostValue {
        return this.poly_liner;
    }

    public get_slab_steel(): CostValue {
        return this.slab_steel;
    }

    public get_footing_steel(): CostValue {
        return this.footing_steel;
    }

    public get_bar_chairs(): CostValue {
        return this.bar_chairs;
    }

    public get_slab_concrete(): CostValue {
        return this.slab_concrete;
    }

    public get_slab_concete_pump(): CostValue {
        return this.slab_concrete_pump;
    }

    public get_footings_concrete(): CostValue {
        return this.footings_concrete;
    }

    public get_footings_concrete_pump(): CostValue {
        return this.footings_concrete_pump;
    }

    public get_slab_coloured_concrete(): CostValue {
        return this.slab_coloured_concrete;
    }

    public get_slab_concrete_finished(): CostValue {
        return this.slab_concrete_finished;
    }
}

import Cosmetic_Options from "./cosmetic_options";
import { area_calculation, footings_concrete, footings_formwork_calculation, footings_steel_bar_chairs, perimiter_calculation, pump_calculations, volume_calculation } from "./cost_calculators";
import CostAnalysis from "./costAnalysis";
import Garage_Slab_commercial from "./project_classes/garage_slab_commercial";
import Project_costs from "./project_costs";

export class Controller {

    private analysis: CostAnalysis;
    private garage_slab_project: Garage_Slab_commercial;
    private project_costs: Project_costs;
    private cosmetic_options: Cosmetic_Options;
    private call_count: number;

    public constructor() {
        this.analysis = new CostAnalysis();
        this.garage_slab_project = new Garage_Slab_commercial("6");
        this.project_costs = new Project_costs();
        this.cosmetic_options = new Cosmetic_Options();
        this.call_count = 0;
    }

    public select_project_type(project_type: number) {
        if (project_type === 0) { return ;}
        const num = Number(project_type);
        this.garage_slab_project = new Garage_Slab_commercial(project_type);
        this.analysis.project_type_selection(num);
    }

    public select_project_shape(project_shape: string) {
        if (project_shape === "") { return ;}
        const s = String(project_shape)
        this.analysis.project_shape_selection(s);
    }
    
    public select_project_shape_dimensions(project_shape_dimensions: string, selection_number: number) {
        if (project_shape_dimensions === "") { return ;}
        const nums = project_shape_dimensions.split(",").map(Number);
        this.analysis.project_shape_dimensions(selection_number, nums);
    }
    
    public get_project_totals(): [number[], number[], number[], number, number, number] {
        const temp = this.analysis.project_totals();
        const out: [number[], number[], number[], number, number, number] = [
            [...temp[0]],
            [...temp[1]],
            [...temp[2]],
            temp[3],
            temp[4],
            temp[5],
        ];

        return out;
    }

    public select_coloured_concrete(coloured_concrete: boolean) {
        this.project_costs.update_slab_coloured_concrete(coloured_concrete);
        this.cosmetic_options.set_coloured_concrete(coloured_concrete);
    }

    public select_concrete_finish(concrete_finish: string) {
        this.project_costs.update_slab_concrete_finish(concrete_finish);
    }

    public select_poly_liner(use_poly_liner: boolean) {
        if (use_poly_liner) {
            this.project_costs.update_poly_liner(true, this.garage_slab_project.get_poly_line_spec());
        } else {
            this.project_costs.update_poly_liner(false, 0);
        }
    }

    public select_poly_liner_spec(poly_liner_spec: number) {
        this.project_costs.update_poly_liner(true, poly_liner_spec);
    }

    public select_slab_pump(slab_pump: boolean) {
        this.project_costs.update_slab_concrete_pump(slab_pump);
    }

    public select_slab_thickness(slab_thickness: number) {
        this.garage_slab_project.modify_slab_thickness(slab_thickness);
    }

    public select_slab_steel(slab_steel: boolean) {
        this.project_costs.slab_steel_required(slab_steel);
    }

    public select_slab_concrete_spec(slab_concrete_spec: string) {
        this.garage_slab_project.modify_concrete_spec(slab_concrete_spec);
    }

    public select_footings(footings: boolean) {
        this.project_costs.footings_required(footings);
        this.garage_slab_project.modify_footings(footings);
    }

    public get_footings_required() {
        return this.garage_slab_project.get_footings_required();
    }
     
        
    public select_footings_pump(footings_pump: boolean) {
        this.project_costs.update_footing_concrete_pump(footings_pump);
    }

    public select_footings_width(footings_width: number) {
        this.garage_slab_project.modify_footings_width(footings_width);
    }

    public select_footings_depth(footings_depth: number) {
        this.garage_slab_project.modify_footings_depth(footings_depth);
    }

    public select_footings_steel(footings_steel: boolean) {
        this.project_costs.footings_steel_required(footings_steel);
    }

    public select_footings_concrete_spec(footings_concrete_spec: string) {
        this.garage_slab_project.modify_footing_concrete_spec(footings_concrete_spec);
    }

    public select_formwork_unit_cost(formwork_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("FORMWORK", formwork_unit_cost, 0);
    }

    public select_formwork_minimum_cost(formwork_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("FORMWORK", 0, formwork_minimum_cost);
    }

    public select_poly_liner_unit_cost(poly_liner_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("POLY_LINER", poly_liner_unit_cost, 0);
    }

    public select_poly_liner_minimum_cost(poly_liner_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("POLY_LINER", 0, poly_liner_minimum_cost);
    }

    public select_slab_steel_unit_cost(slab_steel_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_STEEL", slab_steel_unit_cost, 0);
    }

    public select_slab_steel_minimum_cost(slab_steel_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_STEEL", 0, slab_steel_minimum_cost);
    }

    public select_footings_steel_unit_cost(footings_steel_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("FOOTING_STEEL", footings_steel_unit_cost, 0);
    }

    public select_footings_steel_minimum_cost(footings_steel_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("FOOTING_STEEL", 0, footings_steel_minimum_cost);
    }

    public select_bar_chairs_unit_cost(bar_chairs_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("BAR_CHAIRS", bar_chairs_unit_cost, 0);
    }

    public select_bar_chairs_minimum_cost(bar_chairs_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("BAR_CHAIRS", 0, bar_chairs_minimum_cost);
    }

    public select_slab_concrete_finish_unit_cost(slab_concrete_finish_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_CONCRETE_FINISH", slab_concrete_finish_unit_cost, 0);
    }

    public select_slab_concrete_finish_minimum_cost(slab_concrete_finish_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_CONCRETE_FINISH", 0, slab_concrete_finish_minimum_cost);
    }

    public select_slab_concrete_unit_cost(slab_concrete_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_CONCRETE", slab_concrete_unit_cost, 0);
    }

    public select_slab_concrete_minimum_cost(slab_concrete_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_CONCRETE", 0, slab_concrete_minimum_cost);
    }

    public select_slab_concrete_pump_unit_cost(slab_concrete_pump_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_CONCRETE_PUMP", slab_concrete_pump_unit_cost, 0);
    }

    public select_slab_concrete_pump_minimum_cost(slab_concrete_pump_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_CONCRETE_PUMP", 0, slab_concrete_pump_minimum_cost);
    }

    public select_footings_concrete_unit_cost(footings_concrete_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("FOOTINGS_CONCRETE", footings_concrete_unit_cost, 0);
    }

    public select_footings_concrete_minimum_cost(footings_concrete_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("FOOTINGS_CONCRETE", 0, footings_concrete_minimum_cost);
    }

    public select_footings_concrete_pump_unit_cost(footings_concrete_pump_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("FOOTING_CONCRETE_PUMP", footings_concrete_pump_unit_cost, 0);
    }

    public select_footings_concrete_pump_minimum_cost(footings_concrete_pump_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("FOOTING_CONCRETE_PUMP", 0, footings_concrete_pump_minimum_cost);
    }

    public select_slab_coloured_concrete_unit_cost(slab_coloured_concrete_unit_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_COLOURED_CONCRETE", slab_coloured_concrete_unit_cost, 0);
    }

    public select_slab_coloured_concrete_minimum_cost(slab_coloured_concrete_minimum_cost: number) {
        this.project_costs.set_unit_minimum_cost("SLAB_COLOURED_CONCRETE", 0, slab_coloured_concrete_minimum_cost);
    }

    public temp() {
        const formwork = perimiter_calculation(this.analysis.project_totals()[3], this.project_costs.get_formwork());
        console.log("Formwork cost ", formwork);
        const poly_liner = area_calculation(this.analysis.project_totals()[4], this.project_costs.get_poly_liner());
        console.log("poly liner ", poly_liner);
        const slab_steel = area_calculation(this.analysis.project_totals()[4], this.project_costs.get_slab_steel());
        console.log("slab steel ", slab_steel);
        const slab_bar_chairs = area_calculation(this.analysis.project_totals()[4], this.project_costs.get_bar_chairs());
        console.log("slab bar chairs ", slab_bar_chairs);
        const slab_pump = pump_calculations(this.project_costs.get_slab_concete_pump(), true);
        console.log("slab pump ", slab_pump);
        const slab_supply_fix = volume_calculation(this.analysis.project_totals()[5], this.project_costs.get_slab_concrete());
        console.log("slab supply & fix ", slab_supply_fix);
        const slab_concrete_finish = area_calculation(this.analysis.project_totals()[4], this.project_costs.get_slab_concrete_finished());
        console.log("slab concrete finish ", slab_concrete_finish);
        const slab_concrete_colour = area_calculation(this.analysis.project_totals()[4], this.project_costs.get_slab_coloured_concrete());
        console.log("slab concrete colour ", slab_concrete_colour);
        const footings_formwork = footings_formwork_calculation(this.analysis.project_totals()[3], this.project_costs.get_formwork(), this.garage_slab_project.get_footings_required());
        console.log("footings_formwork ", footings_formwork);
        const footings_pump = pump_calculations(this.project_costs.get_footings_concrete_pump(), this.garage_slab_project.get_footings_required());
        console.log("footings pump ", footings_pump);
        const footings_steel = perimiter_calculation(this.analysis.project_totals()[3], this.project_costs.get_footing_steel());
        console.log("footings steel ", footings_steel);
        const bar_chairs = footings_steel_bar_chairs(this.analysis.project_totals()[4], this.garage_slab_project.get_footings_width(), this.project_costs.get_bar_chairs(), this.garage_slab_project.get_footings_required());
        console.log("footings bar chairs ", bar_chairs);
        const footings_supply_fix = footings_concrete(this.analysis.project_totals()[3], this.garage_slab_project.get_footings_width(), this.garage_slab_project.get_footings_depth(), this.project_costs.get_footings_concrete(), this.garage_slab_project.get_footings_required());
        console.log("footings supply & fix ", footings_supply_fix);
    }

    public total_cost() {
        return perimiter_calculation(this.analysis.project_totals()[3], this.project_costs.get_formwork()) +
        area_calculation(this.analysis.project_totals()[4], this.project_costs.get_poly_liner()) + 
        area_calculation(this.analysis.project_totals()[4], this.project_costs.get_slab_steel()) +
        area_calculation(this.analysis.project_totals()[4], this.project_costs.get_bar_chairs()) +
        pump_calculations(this.project_costs.get_slab_concete_pump(), true) +
        volume_calculation(this.analysis.project_totals()[5], this.project_costs.get_slab_concrete()) +
        area_calculation(this.analysis.project_totals()[4], this.project_costs.get_slab_concrete_finished()) +
        area_calculation(this.analysis.project_totals()[4], this.project_costs.get_slab_coloured_concrete()) +
        footings_formwork_calculation(this.analysis.project_totals()[3], this.project_costs.get_formwork(), this.garage_slab_project.get_footings_required()) +
        pump_calculations(this.project_costs.get_footings_concrete_pump(), this.garage_slab_project.get_footings_required()) +
        perimiter_calculation(this.analysis.project_totals()[3], this.project_costs.get_footing_steel()) +
        footings_steel_bar_chairs(this.analysis.project_totals()[4], this.garage_slab_project.get_footings_width(), this.project_costs.get_bar_chairs(), this.garage_slab_project.get_footings_required()) +
        footings_concrete(this.analysis.project_totals()[3], this.garage_slab_project.get_footings_width(), this.garage_slab_project.get_footings_depth(), this.project_costs.get_footings_concrete(), this.garage_slab_project.get_footings_required());
    }
    
}

export const controller = new Controller();
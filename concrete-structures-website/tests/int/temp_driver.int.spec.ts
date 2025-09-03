import { describe, it, expect } from 'vitest';
import Cosmetic_Options from "../../src/utilities/helpers/cosmetic_options";
import { area_calculation, footings_concrete, footings_formwork_calculation, footings_steel_bar_chairs, perimiter_calculation, pump_calculations, volume_calculation } from "../../src/utilities/helpers/cost_calculators";
import CostAnalysis from "../../src/utilities/helpers/costAnalysis";
import Garage_Slab_commercial from "../../src/utilities/helpers/project_classes/garage_slab_commercial";
import Project_costs from "../../src/utilities/helpers/project_costs";

describe('Overall test driver', () => {
    it('Default calculations test', () => {
        const analysis = new CostAnalysis();
        const garage_slab_project = new Garage_Slab_commercial("6");
        const project_costs = new Project_costs();
        const cosmetic_options = new Cosmetic_Options();

        analysis.project_type_selection(6);
        analysis.project_shape_selection("RECTANGLE");
        analysis.project_shape_dimensions(1, [12000, 3000]);

        analysis.project_shape_selection("RECTANGLE");
        analysis.project_shape_dimensions(2, [5000, 5000]);
        const analysis_output = analysis.project_totals();
        const total_perimiter = analysis_output[3];
        const total_area = analysis_output[4];
        const total_volume = analysis_output[5];

        garage_slab_project.modify_footings(true, false);
        cosmetic_options.set_coloured_concrete(false);

        project_costs.update_poly_liner(true, garage_slab_project.get_poly_line_spec());
        project_costs.footings_required(garage_slab_project.get_footings_required());
        project_costs.update_slab_coloured_concrete(cosmetic_options.get_coloured_concrete());
        project_costs.slab_steel_required(garage_slab_project.get_slab_steel());
        project_costs.update_slab_concrete_pump(false);
        project_costs.set_unit_minimum_cost("FORMWORK", 2.00, 50.00);
        project_costs.set_unit_minimum_cost("POLY_LINER", 5.00, 47.00);
        project_costs.set_unit_minimum_cost("SLAB_STEEL", 1.50, 0);
        project_costs.set_unit_minimum_cost("SLAB_CONCRETE_FINISH", 3.00, 0);
        project_costs.set_unit_minimum_cost("BAR_CHAIRS", 0.40, 0);

        // Slab formwork calculation
        expect(perimiter_calculation(total_perimiter, project_costs.get_formwork())).toBe(100.00);

        // Poly liner calculation
        expect(area_calculation(total_area, project_costs.get_poly_liner())).toBe(305.00);

        // Slab steel - square mesh
        expect(area_calculation(total_area, project_costs.get_slab_steel())).toBe(91.50);

        // Slab steel - bar chairs
        expect(area_calculation(total_area, project_costs.get_bar_chairs())).toBe(55.00);

        // Slab - concrete pump
        expect(pump_calculations(project_costs.get_slab_concete_pump(), true)).toBe(0.00);

        // Slab concrete supply
        expect(volume_calculation(total_volume, project_costs.get_slab_concrete())).toBe(4880.00);

        // Slab concrete finish
        expect(area_calculation(total_area, project_costs.get_slab_concrete_finished())).toBe(183.00);

        // Slab concrete colour
        expect(area_calculation(total_area, project_costs.get_slab_coloured_concrete())).toBe(0.00);

        // Footings formwork
        expect(footings_formwork_calculation(total_perimiter, project_costs.get_formwork(), garage_slab_project.get_footings_required())).toBe(200.00);

        // Footings - concrete pump
        expect(pump_calculations(project_costs.get_footings_concrete_pump(), garage_slab_project.get_footings_required())).toBe(500.00);

        // Footing steel - trench mesh
        expect(perimiter_calculation(total_perimiter, project_costs.get_footing_steel())).toBe(250.00);

        // Footing steel - bar chairs
        expect(footings_steel_bar_chairs(total_area, garage_slab_project.get_footings_width(), project_costs.get_bar_chairs(), garage_slab_project.get_footings_required())).toBe(55.00);

        // Footings concrete supply
        expect(footings_concrete(total_perimiter, garage_slab_project.get_footings_width(), garage_slab_project.get_footings_depth(), project_costs.get_footings_concrete(), garage_slab_project.get_footings_required())).toBe(2400.00)
    })

    
})



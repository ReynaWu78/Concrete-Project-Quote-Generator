import { Controller } from '../../src/utilities/helpers/controller';
import { describe, it, expect } from 'vitest';

describe('Controller test', () => {
    it('Project No: 1, Shape 1: Square, Shape 2: None, Slab Thickness: 25, Coloured Concrete: Yes (unit cost: 10.00), Finish: Stamped', () => {
        const controller = new Controller();
    
        controller.select_project_type(1);
        controller.select_project_shape("SQUARE");
        controller.select_project_shape_dimensions("12000,12000", 1);
        controller.select_coloured_concrete(true);
        controller.select_concrete_finish("stamped");
        controller.select_slab_coloured_concrete_unit_cost(10.0);
        controller.select_poly_liner(false);
        controller.select_slab_steel(false);
        controller.select_slab_pump(false);
        controller.select_slab_thickness(25);
        controller.select_footings(false);
    
        expect(controller.total_cost()).toBe(6386.00)
    
    
    })
})
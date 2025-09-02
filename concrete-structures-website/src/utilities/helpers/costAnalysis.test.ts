import { describe, it, expect } from 'vitest';
import CostAnalysis from "./costAnalysis";

describe('CostAnalysis', () => {
    it('Check Project totals calculations', () => {
        const analysis = new CostAnalysis();
        analysis.project_type_selection(6)
        analysis.project_shape_selection("RECTANGLE")
        analysis.project_shape_dimensions(1, [12000, 3000])

        analysis.project_shape_selection("RECTANGLE")
        analysis.project_shape_dimensions(2, [5000, 5000])

        // Calculate expected values:
        // Rectangle 1: 12000 x 3000
        // Perimeter: 2 * (12000 + 3000) = 2 * 15000 = 30000
        // Area: 12000 * 3000 = 36000000
        // Volume: 200 * 36000000 = 7200000000 (slab thickness 6 = 200mm)
        
        // Rectangle 2: 5000 x 5000
        // Perimeter: 2 * (5000 + 5000) = 2 * 10000 = 20000
        // Area: 5000 * 5000 = 25000000
        // Volume: 200 * 25000000 = 5000000000
        
        // Totals:
        // Total perimeter: 30000 + 20000 = 50000
        // Total area: 36000000 + 25000000 = 61000000
        // Total volume: 7200000000 + 5000000000 = 12200000000

        expect(analysis.project_totals()).toStrictEqual([
            [30000, 20000],           // shape_perimeters
            [36000000, 25000000],     // shape_areas
            [7200000000, 5000000000], // shape_volumes
            50000,                    // total_perimiter
            61000000,                 // total_area
            12200000000               // total_volume
        ])
    })
})

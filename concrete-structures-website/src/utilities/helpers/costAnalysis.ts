
import { SlabThickness } from "../temp_data_files/slab_thickness";
import { ShapeAreaDict } from "../utils/areas";
import { ShapePerimeterDict } from "../utils/perimeters";

interface ShapeData {
    name: string;
    dimensions: number[];
}

/**
 * Does the calculations for perimetre, area and volume based on inputed shapes.
 * Functionally does the calculations for the Project type, Project shape 1, Dimensions of shape 1,
 * Project shape 2, Dimensions of shape 2 and totals.
 */
export default class CostAnalysis {

    // private total_cost: number; // Unused - commented out for future use
    // private data_base_connection_class: any; // Unused - commented out for future use
    private shapes_list: ShapeData[]; // List takes in shape name and dimensions list for efficiency
    private project_number: number;

    public constructor() {
        // this.data_base_connection_class = null; // Replace with some database connection of some kind
        this.shapes_list = []; // List takes in shape name and dimensions list for efficiency
        this.project_number = 0;
    }

    /**
     * Honestly not sure about this one
     * @param project_number project number from Project type in the excel
     */
    public project_type_selection(project_number: number): void {
        // Gets the project cost class - see B71 on the excel
        // I assume there will be different inputs for different projects
        // Probably needs to call the database to match this stuff
        this.project_number = project_number;
    }

    /**
     * Finds adds the given shape to the overall list
     * @param shape_name Shape name: RECTANGLE, SQUARE, PARALLELOGRAM, CIRCLE, HEXAGON, TRAPEZOID, OCTAGON.
     */
    project_shape_selection(shape_name: string): void {
        this.shapes_list.push({ name: shape_name, dimensions: [] });
    }

    /**
     * Adds the given dimensions for a particular shape
     * @param selection_number Say its shape 1, or 2 see that part of the excel
     * @param dimensions_list List of dimensions for a given shape - length of side section
     */
    project_shape_dimensions(selection_number: number, dimensions_list: number[]): void {
        console.log("Running amount");
        const shape = this.shapes_list[selection_number - 1];
        if (shape) {
            shape.dimensions = shape.dimensions.concat(dimensions_list);
        }
    }

    /**
     * Calculates the overall areas, volumes, perimeters for all the given shapes
     * @returns List: list of perimeters for all given shapes, list of areas for all given shapes, list of volumes for all given shapes, total perimeter, total area, total volume
     */
    project_totals(): [number[], number[], number[], number, number, number] {
        const shape_perimeter: number[] = [];
        const shape_area: number[] = [];
        const shape_volume: number[] = [];

        let total_perimeter = 0;
        let total_area = 0;
        let total_volume = 0;
        
        for (const shape of this.shapes_list) {
            const area = ShapeAreaDict[shape.name]?.(shape.dimensions) || 0;
            const perimeter = ShapePerimeterDict[shape.name]?.(shape.dimensions) || 0;
            const volume = SlabThickness[this.project_number] * area;
            
            shape_perimeter.push(perimeter);
            shape_area.push(area);
            shape_volume.push(volume);
        }
        
        total_perimeter = this.adder(shape_perimeter);
        total_area = this.adder(shape_area);
        total_volume = this.adder(shape_volume);

        return [
            shape_perimeter,
            shape_area,
            shape_volume,
            total_perimeter,
            total_area,
            total_volume
        ];
    }

    private adder(list: number[]): number {
        let total = 0;
        for (let i = 0; i < list.length; i++) {
            total += list[i];
        }
        return total;
    }
}

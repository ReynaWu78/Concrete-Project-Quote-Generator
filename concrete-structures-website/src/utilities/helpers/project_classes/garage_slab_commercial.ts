import { PolyLiner } from "../../temp_data_files/6mm_poly_liner_required";
import { ConcreteSlabSpecs } from "../../temp_data_files/concrete_slab_spec";
import { FootingRequired } from "../../temp_data_files/footings_required";
import { SlabReinforcing } from "../../temp_data_files/slab_reinforcing";
import { SlabThickness } from "../../temp_data_files/slab_thickness";

/** 
 * Represents the Inputs for Garage slab - commercial vehicles - I assume there will be different inputs
 * for different projects hence the separate class.
 * Consider this as more of a collector class - holds information to be accessed by other functions/classes.
 * Modify means a user input is being added - see 'You' section
 */
export default class Garage_Slab_commercial {
    private use_poly_line: boolean;
    private poly_line_spec: number;
    private pump_required: boolean;
    private slab_thickness: number;
    private slab_steel: boolean;
    private slab_concrete_spec: string | null;
    private footings_required: boolean;
    private footing_pump_required: boolean;
    private footings_width: number;
    private footings_depth: number;
    private trench_mesh_required: boolean;
    private footing_concrete_spec: string | null;

    // Initialising the default 'RenoPilot' values seen in the excel
    public constructor(number: any) {
        this.use_poly_line = PolyLiner[number][0];
        this.poly_line_spec = PolyLiner[number][1];
        this.pump_required = true
        this.slab_thickness = SlabThickness[number]
        this.slab_steel = SlabReinforcing[number][0]
        this.slab_concrete_spec = ConcreteSlabSpecs[number]
        this.footings_required = FootingRequired[number][0]
        this.footing_pump_required = true;
        this.footings_width = FootingRequired[number][2][0]
        this.footings_depth = FootingRequired[number][2][1]
        this.trench_mesh_required = FootingRequired[number][1]
        this.footing_concrete_spec = this.slab_concrete_spec
    }

    public modify_poly_liner(use: boolean = this.use_poly_line, spec: number = this.poly_line_spec): void {
        this.use_poly_line = use;
        this.poly_line_spec = spec;
    }

    public modify_pump_required(use: boolean): void {
        this.pump_required = use;
    }

    public modify_slab_thickness(thickness: number): void {
        this.slab_thickness = thickness;
    }

    public modify_concrete_spec(spec: string | null): void {
        this.slab_concrete_spec = spec;
    }

    public modify_slab_steel(value: boolean): void {
        this.slab_steel = value;
    }

    /**
     * Change the footing specifications
     * @param required Are footings required
     * @param pump Is a pump required
     * @param width Footings width
     * @param depth Footings depth
     * @param trench_mesh_required Is trench mesh required (steel) 
     * @param spec Footings spec - currently null due to unknown excel values
     */
    public modify_footings(required: boolean = this.footings_required, pump: boolean = this.footing_pump_required, width: number = this.footings_width, depth: number = this.footings_depth, trench_mesh_required: boolean = this.trench_mesh_required, spec: string | null = this.footing_concrete_spec): void {
        this.footings_required = required;
        this.footing_pump_required = pump;
        this.footings_width = width;
        this.footings_depth = depth;
        this.trench_mesh_required = trench_mesh_required;
        this.footing_concrete_spec = spec;
    }

    /**
     * Change the footing specifications
     * @param width Footings width
     */
    public modify_footings_width(width: number): void {
        this.footings_width = width;
    }

    /**
     * Change the footing specifications
     * @param depth Footings depth
     */
    public modify_footings_depth(depth: number): void {
        this.footings_depth = depth;
    }

    /**
     * Change the footing specifications
     * @param spec Footings spec - currently null due to unknown excel values
     */
    public modify_footing_concrete_spec(spec: string | null): void {
        this.footing_concrete_spec = spec;
    }

    public get_use_poly_line(): boolean {
        return this.use_poly_line;
    }

    public get_pump_required(): boolean {
        return this.pump_required;
    }

    public get_poly_line_spec(): number {
        return this.poly_line_spec;
    }

    public get_slab_thickness(): number {
        return this.slab_thickness;
    }

    public get_slab_concrete_spec(): string | null {
        return this.slab_concrete_spec;
    }

    public get_footings_required(): boolean {
        return this.footings_required;
    }

    public get_footings_width(): number {
        return this.footings_width;
    }

    public get_footings_depth(): number {
        return this.footings_depth;
    }

    public get_trench_mesh_required(): boolean {
        return this.trench_mesh_required;
    }

    public get_footing_concrete_spec(): string | null {
        return this.footing_concrete_spec;
    }

    public get_slab_steel(): boolean {
        return this.slab_steel;
    }
}

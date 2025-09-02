/**  
 * Represents the 'Cosmetic options' part of the excel,
 * Honestly unsure if this is really necessary - later work may delete it.
 * Consider this as more of a collector class - holds information to be accessed by other functions/classes 
*/
export default class Cosmetic_Options {
    private coloured_concrete: boolean;
    private surface_finish: string;

    /**
     * Sets the default values
     */
    public constructor() {
        this.coloured_concrete = false;
        this.surface_finish = "trowelled";
    }

    // For changing from the default
    public set_coloured_concrete(coloured: boolean): void {
        this.coloured_concrete = coloured;
    }

    public set_surface_finish(finish: string): void {
        this.surface_finish = finish;
    }

    public get_coloured_concrete(): boolean {
        return this.coloured_concrete;
    }

    public get_surface_finish(): string {
        return this.surface_finish;
    }
}

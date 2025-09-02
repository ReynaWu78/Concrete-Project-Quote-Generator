/**
 * Represents the slab reinforcing section of the excel
 * List: [reinforcing required, name of reinforcing, [width of reinforcing, length of reinforcing], cost per sheet]
 * All names are referred to as null as most are either empty and one says F62
 * For projects 3-6 reinforcing is required but the name, width, length and $/sheet is not included - thus left blank
 */
export const SlabReinforcing: Record<number, [boolean, string | null, [number, number], number]> = {
    1: [false, null, [0, 0], 0],
    2: [true, null, [2400, 6000], 160],
    3: [true, null, [0, 0], 0],
    4: [true, null, [0, 0], 0],
    5: [true, null, [0, 0], 0],
    6: [true, null, [0, 0], 0],
    7: [false, null, [0, 0], 0],
}

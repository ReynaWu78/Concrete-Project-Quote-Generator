/**
 * Represents footings required section of the excel
 * List corresponds to [Footings required, steel needed for footings, width of footing, depth of footing]
 */
export const FootingRequired: Record<number, [boolean, boolean, [number, number]]> = {
    1: [false, false, [0, 0]],
    2: [false, false, [0, 0]],
    3: [false, false, [0, 0]],
    4: [false, false, [0, 0]],
    5: [true, true, [300, 300]],
    6: [true, true, [400, 300]],
    7: [false, false, [0, 0]],
}

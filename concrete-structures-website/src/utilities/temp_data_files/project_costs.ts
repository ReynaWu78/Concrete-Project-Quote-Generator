// Unit cost, minimum cost
/**
 * Corresponds to the project costs section of the excel
 * List: [cost per unit, minimum cost of project]
 * Potentially to be updated through the matrix references in the excel file
 */
export const project_costs: Record<string, [number, number] | Record<string, [number, number]>> = {
    "10mm Poly liner": [2.00, 51.00],
    "15mm Poly liner": [3.00, 52.00],
    "square mesh": [2.00, 53.00],
    "formwork": [1.00, 50.00],
    "trench mesh": [5.00, 54.00],
    "bar chairs": [0.50, 55.00],
    "slab - concrete pump": [1000.00, 1000.00],
    "footings concrete": [400.00, 58.00],
    "footings - concrete pump": [500.00, 500.00],
    "slab - concrete coloured": [20.00, 20.00],
    "slab - concrete finished": {
        "trowelled": [3.00, 35.00],
        "brushed": [3.00, 59.00],
        "stamped": [4.00, 60.00],
        "exposed aggregate": [5.00, 61.00]
    },
    "concrete slab": [400.00, 57.00]
}

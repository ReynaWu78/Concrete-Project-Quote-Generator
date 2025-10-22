/**
 * @fileoverview CostsSection - Component for managing unit costs and minimums
 *
 * This component displays and manages the cost configuration table that drives all cost calculations in the concrete calculator. It provides inputs for:
 * - Unit Costs: Price per unit of measurement ($/m², $/m³, $/lineal m, etc.)
 * - Minimum Costs: Minimum charges regardless of quantity
 *
 * The section dynamically shows/hides cost rows based on selected options:
 * - Poly Liner costs: Only visible when poly liner is selected
 * - Steel/Bar Chair costs: Only visible when slab steel is selected
 * - Footings costs: Only visible when footings are required
 * - Coloured Concrete costs: Only visible when coloured concrete is selected
 * - Surface Finish costs: Only visible when a finish is selected
 *
 * All cost inputs are validated for positive numbers and required fields.
 * These values are used by the backend calculation functions in DefaultValues.ts.
 */

import { useFormContext } from '@/components/calculator-form/contexts/FormContext';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values';

/**
 * CostsSection Component
 *
 * Renders a dynamic cost configuration table with conditional rows based on selected options. 
 * Provides input fields for unit costs and minimum charges.
 *
 * @returns {JSX.Element} Cost configuration table with conditional visibility
 */
export default function CostsSection() {
  // Access form methods and watch for conditional cost row visibility
  const { register, watch, errors } = useFormContext<DefaultValuesTemplate>();

  // Watch various options to conditionally show/hide related cost rows
  const polyLinerWatch = watch("polyLinerOptions.polyLiner");
  const slabSteelWatch = watch("slabOptions.slabSteel");
  const footingsWatch = watch("footingsOptions.footingsRequired");
  const colouredConcreteWatch = watch("cosmeticOptions.colouredConcrete");
  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish");

  return (
    <div id="costs" data-testid="costs" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4">Costs</h3>
      
      <div className="grid grid-cols-4 gap-x-4 gap-y-3 items-start"> 
        {/* Headers */}
        <span className="font-semibold text-gray-700">Item</span>
        <span className="font-semibold text-gray-700">Unit</span>
        <span className="font-semibold text-gray-700">Unit Cost ($)</span>
        <span className="font-semibold text-gray-700">Minimum Cost ($)</span>
        
        {/* --- Row for Formwork --- */}
        <label className="text-gray-700 self-center">Formwork</label>
        <span className="text-sm text-gray-600 self-center">$/lineal m</span>
        <div data-testid="formwork-cost">
          <input
            type="number"
            step="any"
            aria-label="costs.formwork"
            {...register("costs.formwork", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.costs?.formwork ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.costs?.formwork && (
            <p className="text-red-500 text-xs mt-1">
              {errors.costs.formwork.message}
            </p>
          )}
        </div>
        <div>
          <input
            type="number"
            step="any"
            aria-label="minimums.formwork"
            {...register("minimums.formwork", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.minimums?.formwork ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.minimums?.formwork && (
            <p className="text-red-500 text-xs mt-1">
              {errors.minimums.formwork.message}
            </p>
          )}
        </div>

        {/* --- Row for Poly Liner --- */}
        {polyLinerWatch && (
          <>
            <label className="text-gray-700 self-center">Poly Liner</label>
            <span  className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
            <div data-testid="poly-liner-cost">
              <input
                type="number"
                step="any"
                aria-label="costs.polyliner"
                {...register("costs.polyLiner", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.polyLiner ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.polyLiner && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.polyLiner.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.polyLiner"
                {...register("minimums.polyLiner", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.polyLiner ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.polyLiner && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.polyLiner.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* --- Row for Slab Steel --- */}
        {slabSteelWatch && (
          <>
            <label className="text-gray-700 self-center">Slab Steel</label>
            <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
            <div>
              <input
                type="number"
                step="any"
                aria-label="costs.slabSteel"
                {...register("costs.slabSteel", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.slabSteel ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.slabSteel && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.slabSteel.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.slabSteel"
                {...register("minimums.slabSteel", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.slabSteel ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.slabSteel && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.slabSteel.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* --- Row for Footings Steel --- */}
        {footingsWatch && (
          <>
            <label className="text-gray-700 self-center">Footings Steel</label>
            <span className="text-sm text-gray-600 self-center">$/lineal m</span>
            <div>
              <input
                type="number"
                step="any"
                aria-label="costs.footingsSteel"
                {...register("costs.footingsSteel", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.footingsSteel ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.footingsSteel && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.footingsSteel.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.footingsSteel"
                {...register("minimums.footingsSteel", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.footingsSteel ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.footingsSteel && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.footingsSteel.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* --- Row for Bar Chairs --- */}
        {slabSteelWatch && (
          <>
            <label className="text-gray-700 self-center">Bar Chairs</label>
            <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
            <div>
              <input
                type="number"
                step="any"
                aria-label="costs.barChairs"
                {...register("costs.barChairs", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.barChairs ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.barChairs && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.barChairs.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.barChairs"
                {...register("minimums.barChairs", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.barChairs ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.barChairs && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.barChairs.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* --- Row for Slab Concrete --- */}
        <label className="text-gray-700 self-center">Slab Concrete</label>
        <span className="text-sm text-gray-600 self-center">$/m<sup>3</sup></span>
        <div>
          <input
            type="number"
            step="any"
            aria-label="costs.slabConcrete"
            {...register("costs.slabConcrete", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.costs?.slabConcrete ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.costs?.slabConcrete && (
            <p className="text-red-500 text-xs mt-1">
              {errors.costs.slabConcrete.message}
            </p>
          )}
        </div>
        <div>
          <input
            type="number"
            step="any"
            aria-label="minimums.slabConcrete"
            {...register("minimums.slabConcrete", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.minimums?.slabConcrete ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.minimums?.slabConcrete && (
            <p className="text-red-500 text-xs mt-1">
              {errors.minimums.slabConcrete.message}
            </p>
          )}
        </div>

        {/* --- Row for Slab Concrete Pump --- */}
        <label className="text-gray-700 self-center">Slab Concrete Pump</label>
        <span className="text-sm text-gray-600 self-center">$</span>
        <div>
          <input
            type="number"
            step="any"
            aria-label="costs.slabConcretePump"
            {...register("costs.slabConcretePump", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.costs?.slabConcretePump ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.costs?.slabConcretePump && (
            <p className="text-red-500 text-xs mt-1">
              {errors.costs.slabConcretePump.message}
            </p>
          )}
        </div>
        <div>
          <input
            type="number"
            step="any"
            aria-label="minimums.slabConcretePump"
            {...register("minimums.slabConcretePump", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.minimums?.slabConcretePump ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.minimums?.slabConcretePump && (
            <p className="text-red-500 text-xs mt-1">
              {errors.minimums.slabConcretePump.message}
            </p>
          )}
        </div>

        {/* --- Row for Footings Concrete --- */}
        {footingsWatch && (
          <>
            <label className="text-gray-700 self-center">Footings Concrete</label>
            <span className="text-sm text-gray-600 self-center">$/m<sup>3</sup></span>
            <div>
              <input
                type="number"
                step="any"
                aria-label="costs.footingsConcrete"
                {...register("costs.footingsConcrete", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.footingsConcrete ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.footingsConcrete && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.footingsConcrete.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.footingsConcrete"
                {...register("minimums.footingsConcrete", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.footingsConcrete ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.footingsConcrete && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.footingsConcrete.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* --- Row for Footings Concrete Pump --- */}
        <label className="text-gray-700 self-center">Footings Concrete Pump</label>
        <span className="text-sm text-gray-600 self-center">$</span>
        <div>
          <input
            type="number"
            step="any"
            aria-label="costs.footingsConcretePump"
            {...register("costs.footingsConcretePump", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.costs?.footingsConcretePump ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.costs?.footingsConcretePump && (
            <p className="text-red-500 text-xs mt-1">
              {errors.costs.footingsConcretePump.message}
            </p>
          )}
        </div>
        <div>
          <input
            type="number"
            step="any"
            aria-label="minimums.footingsConcretePump"
            {...register("minimums.footingsConcretePump", {
              required: "This field cannot be empty.",
              min: { value: 0, message: "Cost must be a positive number." },
            })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
              errors.minimums?.footingsConcretePump ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.minimums?.footingsConcretePump && (
            <p className="text-red-500 text-xs mt-1">
              {errors.minimums.footingsConcretePump.message}
            </p>
          )}
        </div>

        {/* --- Row for Coloured Concrete --- */}
        {colouredConcreteWatch && (
          <>
            <label className="text-gray-700 self-center">Coloured Concrete</label>
            <span className="text-sm text-gray-600 self-center">$/m<sup>3</sup></span>
            <div>
              <input
                type="number"
                step="any"
                aria-label="costs.slabConcreteColoured"
                {...register("costs.slabConcreteColoured", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.slabConcreteColoured ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.slabConcreteColoured && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.slabConcreteColoured.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.slabConcreteColoured"
                {...register("minimums.slabConcreteColoured", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.slabConcreteColoured ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.slabConcreteColoured && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.slabConcreteColoured.message}
                </p>
              )}
            </div>
          </>
        )}

        {/* --- Row for Surface Finish --- */}
        {surfaceFinishWatch && (
          <>
            <label className="text-gray-700 self-center">Surface Finish</label>
            <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
            <div>
              <input
                type="number"
                step="any"
                aria-label="costs.slabConcreteFinish"
                {...register("costs.slabConcreteFinish", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.costs?.slabConcreteFinish ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.costs?.slabConcreteFinish && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.costs.slabConcreteFinish.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="number"
                step="any"
                aria-label="minimums.slabConcreteFinish"
                {...register("minimums.slabConcreteFinish", {
                  required: "This field cannot be empty.",
                  min: { value: 0, message: "Cost must be a positive number." },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.minimums?.slabConcreteFinish ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.minimums?.slabConcreteFinish && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.minimums.slabConcreteFinish.message}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
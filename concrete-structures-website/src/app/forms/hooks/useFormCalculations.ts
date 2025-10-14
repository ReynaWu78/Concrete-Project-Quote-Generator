/**
 * @file This file contains the useFormCalculations custom hook, which is responsible for handling all derived cost calculations
 * based on the user's selections in the CalculatorForm. It uses useEffect to watch for changes in form values and updates costs accordingly.
 */
import { useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { costData } from '@/components/calculator-form/utils/constants';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values';

/**
 * A custom hook that dynamically calculates and updates costs in the form.
 * It watches for changes in various form fields (like project type, poly-liner options, etc.)
 * and uses `useEffect` to update the cost and minimum values in the form state.
 *
 * @param {UseFormReturn<DefaultValuesTemplate>} formMethods - The return object from `useForm`.
 */
export function useFormCalculations(formMethods: UseFormReturn<DefaultValuesTemplate>) {
  const { watch, setValue, getValues } = formMethods;

  const projectType = watch("projectType");
  const polyLinerWatch = watch("polyLinerOptions.polyLiner");
  const polyLinerSpecWatch = watch("polyLinerOptions.polyLinerSpec");
  const slabSteelWatch = watch("slabOptions.slabSteel");
  const footingsWatch = watch("footingsOptions.footingsRequired");
  const colouredConcreteWatch = watch("cosmeticOptions.colouredConcrete");
  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish");

  // Poly-liner
  useEffect(() => {
    const enabled = getValues("polyLinerOptions.polyLiner");
    if (enabled) {
      const specValue = getValues("polyLinerOptions.polyLinerSpec");
      if (specValue == 10) {
        setValue("costs.polyLiner", costData.polyLiner10.cost);
        setValue("minimums.polyLiner", costData.polyLiner10.minimum);
      } else if (specValue == 15) {
        setValue("costs.polyLiner", costData.polyLiner15.cost);
        setValue("minimums.polyLiner", costData.polyLiner15.minimum);
      } else {
        setValue("costs.polyLiner", -1);
        setValue("minimums.polyLiner", -1);
      }
    } else {
      setValue("costs.polyLiner", -1);
      setValue("minimums.polyLiner", -1);
      setValue("polyLinerOptions.polyLinerSpec", "");
    }
  }, [projectType, polyLinerWatch, polyLinerSpecWatch, setValue, getValues]);

  // Slab steel + bar chairs
  useEffect(() => {
    if (getValues("slabOptions.slabSteel")) {
      setValue("costs.slabSteel", costData.slabMesh.cost);
      setValue("minimums.slabSteel", costData.slabMesh.minimum);
      setValue("costs.barChairs", costData.barChairs.cost);
      setValue("minimums.barChairs", costData.barChairs.minimum);
    } else {
      setValue("costs.slabSteel", -1);
      setValue("minimums.slabSteel", -1);
      setValue("costs.barChairs", -1);
      setValue("minimums.barChairs", -1);
    }
  }, [projectType, slabSteelWatch, setValue, getValues]);

  // Footings
  useEffect(() => {
    if (getValues("footingsOptions.footingsRequired")) {
      setValue("costs.footingsSteel", costData.footingsMesh.cost);
      setValue("minimums.footingsSteel", costData.footingsMesh.minimum);
      setValue("costs.footingsConcrete", costData.concreteFootings.cost);
      setValue("minimums.footingsConcrete", costData.concreteFootings.minimum);
    } else {
      setValue("costs.footingsSteel", -1);
      setValue("minimums.footingsSteel", -1);
      setValue("costs.footingsConcrete", -1);
      setValue("minimums.footingsConcrete", -1);
    }
  }, [projectType, footingsWatch, setValue, getValues]);

  // Coloured concrete
  useEffect(() => {
    if (colouredConcreteWatch) {
      setValue("costs.slabConcreteColoured", costData.colouredConcrete.cost);
      setValue("minimums.slabConcreteColoured", costData.colouredConcrete.minimum);
    } else {
      setValue("costs.slabConcreteColoured", -1);
      setValue("minimums.slabConcreteColoured", -1);
    }
  }, [colouredConcreteWatch, setValue]);

  // Surface finish
  useEffect(() => {
    const finishUnitCosts: Record<string, number> = {
      trowelled: costData.slabFinish.trowelled.cost,
      brushed: costData.slabFinish.brushed.cost,
      stamped: costData.slabFinish.stamped.cost,
      exposedAggregate: costData.slabFinish.exposedAggregate.cost,
    };
    const finishMinCosts: Record<string, number> = {
      trowelled: costData.slabFinish.trowelled.minimum,
      brushed: costData.slabFinish.brushed.minimum,
      stamped: costData.slabFinish.stamped.minimum,
      exposedAggregate: costData.slabFinish.exposedAggregate.minimum,
    };
    setValue("costs.slabConcreteFinish", finishUnitCosts[surfaceFinishWatch] ?? -1);
    setValue("minimums.slabConcreteFinish", finishMinCosts[surfaceFinishWatch] ?? -1);
  }, [surfaceFinishWatch, setValue]);
}

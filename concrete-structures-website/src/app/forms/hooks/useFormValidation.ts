/**
 * @file This file contains the useFormValidation custom hook, which is responsible for handling the validation logic for the multi-page CalculatorForm.
 * It includes functions to validate specific pages of the form and to manage page-specific errors.
 */
import { UseFormReturn } from 'react-hook-form';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values';

const PAGE_ERROR_PATHS: Record<number, string[]> = {
  0: ["projectType", "shapes"],
  1: ["cosmeticOptions", "polyLinerOptions", "slabOptions", "footingsOptions"],
  2: ["costs", "minimums", "totalCost"],
};

/**
 * Custom hook for handling multi-page form validation.
 *
 * @param setCurrentPage - Function to set the current page.
 * @param formMethods - React Hook Form methods.
 * @returns An object with validation functions and page error paths.
 */
export function useFormValidation(
  setCurrentPage: (page: number | ((prev: number) => number)) => void, 
  formMethods: UseFormReturn<DefaultValuesTemplate>
) {
  const { trigger, clearErrors, getValues, setError } = formMethods;

  /**
   * Clears errors for a specific page.
   * @param page - The page number to clear errors for.
   */
  function clearPageErrors(page: number) {
    clearErrors(PAGE_ERROR_PATHS[page] as any);
  }

  /**
   * Validates the geometry page (page 0).
   * @returns A promise that resolves to a boolean indicating if the page is valid.
   */
  async function validateGeometryPage() {
    clearPageErrors(0);
    const ok = await trigger("shapes");
    if (!ok) setCurrentPage(0);
    return ok;
  }

  /**
   * Validates the cosmetics page (page 1).
   * @returns A promise that resolves to a boolean indicating if the page is valid.
   */
  async function validateCosmeticsPage() {
    clearPageErrors(1);
    let allOk = await trigger("cosmeticOptions.surfaceFinish");

    const values = getValues();
    const { polyLinerOptions, footingsOptions } = values;

    if (polyLinerOptions.polyLiner && !polyLinerOptions.polyLinerSpec) {
      setError("polyLinerOptions.polyLinerSpec", {
        type: "required",
        message: "Poly-liner specification is required when poly-liner is selected.",
      });
      allOk = false;
    }

    if (footingsOptions.footingsRequired) {
      const width = footingsOptions.footingsWidth;
      if (width === null || width === undefined || width === "" || Number(width) <= 0) {
        setError("footingsOptions.footingsWidth", {
          type: "min",
          message: "Footings width must be greater than 0.",
        });
        allOk = false;
      }

      const depth = footingsOptions.footingsDepth;
      if (depth === null || depth === undefined || depth === "" || Number(depth) <= 0) {
        setError("footingsOptions.footingsDepth", {
          type: "min",
          message: "Footings depth must be greater than 0.",
        });
        allOk = false;
      }
    }

    if (!allOk) {
      setCurrentPage(1);
    }

    return allOk;
  }

  return { validateGeometryPage, validateCosmeticsPage, clearPageErrors, PAGE_ERROR_PATHS };
}

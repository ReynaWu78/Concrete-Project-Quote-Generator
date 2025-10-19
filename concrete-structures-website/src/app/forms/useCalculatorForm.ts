 
"use client";
/**
 * A comprehensive custom hook that encapsulates the entire logic for the multi-page calculator form.
 * It handles:
 * - Form state management using `react-hook-form`.
 * - Dynamic fields for shapes using `useFieldArray`.
 * - Multi-page navigation and validation.
 * - Real-time cost calculations based on user input.
 * - Form submission to the backend API.
 * - JSON import/export functionality.
 *
 * @returns An object containing all the necessary methods, state variables, and handlers to power the `CalculatorForm` component.
 */
import { useEffect, useState, useCallback } from "react";
import { useForm, useFieldArray, FieldErrors } from "react-hook-form";
import { defaultValuesMap, DefaultValuesTemplate } from "@/app/forms/RHF-default-values";
import { costData, shapeDimensionConfig } from "@/components/calculator-form/utils/constants";
import { exportConfig, importConfig } from "@/components/calculator-form/utils/jsonUtils";
import { collectErrorMessages } from "@/components/calculator-form/utils/errorUtils";

const PAGE_ERROR_PATHS: Record<number, string[]> = {
  0: ["projectType", "shapes"],
  1: ["cosmeticOptions", "polyLinerOptions", "slabOptions", "footingsOptions"],
  2: ["costs", "minimums", "totalCost"],
};

export function useCalculatorForm() {
  const formMethods = useForm<DefaultValuesTemplate>({
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUnregister: false,
  });

  const {
    register,
    watch,
    reset,
    setValue,
    control,
    getValues,
    handleSubmit,
    setError,
    clearErrors,
    trigger,
    formState: { errors },
  } = formMethods;

  const {
    fields: shapeFields,
    append: appendShape,
    remove: removeShape,
    replace: replaceShapes,
  } = useFieldArray({ control, name: "shapes" });

  const [currentPage, setCurrentPage] = useState(0);
  const [backendTotal, setBackendTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const errorList = collectErrorMessages(errors as FieldErrors);

  // Watches for triggering effects
  const projectType = watch("projectType");
  const shapes = watch("shapes");
  const surfaceFinish = watch("cosmeticOptions.surfaceFinish");
  const polyLiner = watch("polyLinerOptions.polyLiner");
  const polyLinerSpec = watch("polyLinerOptions.polyLinerSpec");
  const slabSteel = watch("slabOptions.slabSteel");
  const footingsRequired = watch("footingsOptions.footingsRequired");
  const colouredConcrete = watch("cosmeticOptions.colouredConcrete");
  const shapeTypeWatch = watch(shapeFields.map((_, i) => `shapes.${i}.shape`));

  // Pre-register fields for validation
  useEffect(() => {
    register("cosmeticOptions.surfaceFinish", { required: "Please select a surface finish." });
  }, [register]);

  // Reset form on projectType change
  useEffect(() => {
    if (projectType) {
      reset(defaultValuesMap[projectType]);
      // Ensure surfaceFinish exists post-reset for validation
      if (getValues("cosmeticOptions.surfaceFinish") == null) {
        setValue("cosmeticOptions.surfaceFinish", "");
      }
      clearErrors();
    }
  }, [projectType, reset, getValues, setValue, clearErrors]);

  // Derived costs for Poly-liner
  useEffect(() => {
    if (polyLiner) {
      const spec = getValues("polyLinerOptions.polyLinerSpec");
      const costInfo = spec == 10 ? costData.polyLiner10 : spec == 15 ? costData.polyLiner15 : null;
      setValue("costs.polyLiner", costInfo?.cost ?? -1);
      setValue("minimums.polyLiner", costInfo?.minimum ?? -1);
    } else {
      setValue("costs.polyLiner", -1);
      setValue("minimums.polyLiner", -1);
      setValue("polyLinerOptions.polyLinerSpec", "");
    }
  }, [projectType, polyLiner, polyLinerSpec, setValue, getValues]);

  // Derived costs for Slab steel + bar chairs
  useEffect(() => {
    if (slabSteel) {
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
  }, [projectType, slabSteel, setValue, getValues]);

  // Derived costs for Footings
  useEffect(() => {
    if (footingsRequired) {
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
  }, [projectType, footingsRequired, setValue, getValues]);

  // Derived costs for Coloured concrete
  useEffect(() => {
    if (colouredConcrete) {
      setValue("costs.slabConcreteColoured", costData.colouredConcrete.cost);
      setValue("minimums.slabConcreteColoured", costData.colouredConcrete.minimum);
    } else {
      setValue("costs.slabConcreteColoured", -1);
      setValue("minimums.slabConcreteColoured", -1);
    }
  }, [colouredConcrete, setValue]);

  // Derived costs for Surface finish
  useEffect(() => {
    const finishCosts = costData.slabFinish as Record<string, { cost: number; minimum: number }>;
    const unitCost = finishCosts[surfaceFinish]?.cost ?? -1;
    const minCost = finishCosts[surfaceFinish]?.minimum ?? -1;
    setValue("costs.slabConcreteFinish", unitCost);
    setValue("minimums.slabConcreteFinish", minCost);
  }, [surfaceFinish, setValue]);

  // Resize dimensions array on shape type change
  useEffect(() => {
    if (!shapes) return;
    shapes.forEach((shape, index) => {
      const shapeType = (shapeTypeWatch && (shapeTypeWatch as any)[index]) ?? shape.shape;
      const requiredDims = shapeDimensionConfig[shapeType] || 1;
      const currentDims = shape.dimensions?.length || 0;
      if (requiredDims !== currentDims) {
        setValue(
          `shapes.${index}.dimensions`,
          Array.from({ length: requiredDims }, () => ({ dimensionValue: null }))
        );
      }
    });
  }, [shapes, shapeTypeWatch, setValue]);

  const clearPageErrors = useCallback((page: number) => {
    clearErrors(PAGE_ERROR_PATHS[page] as any);
  }, [clearErrors]);

  const validatePage = useCallback(async (page: number) => {
    clearPageErrors(page);
    const pathsToValidate = {
      0: "shapes",
      1: [
        "cosmeticOptions.surfaceFinish",
        "polyLinerOptions.polyLinerSpec",
        "footingsOptions.footingsWidth",
        "footingsOptions.footingsDepth",
      ],
    }[page];

    if (!pathsToValidate) return true;

    const ok = await trigger(pathsToValidate as any);
    if (!ok) setCurrentPage(page);
    return ok;
  }, [trigger, clearPageErrors]);

  const handleNextPage = async () => {
    if (currentPage < 2) {
      const ok = await validatePage(currentPage);
      if (ok) {
        clearPageErrors(currentPage + 1);
        setCurrentPage(p => p + 1);
      }
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(p => p - 1);
    }
  };

  const handleNavigateToPage = async (targetPage: number) => {
    if (targetPage > currentPage) {
      let ok = true;
      for (let i = currentPage; i < targetPage; i++) {
        ok = await validatePage(i);
        if (!ok) {
          setCurrentPage(i);
          return;
        }
      }
    }
    setCurrentPage(targetPage);
  };

  const onSubmit = async (data: DefaultValuesTemplate) => {
    setLoading(true);
    setServerError(null);

    // Final validation before submission
    const geoOk = await validatePage(0);
    const cosmeticOk = await validatePage(1);
    if (!geoOk || !cosmeticOk) {
      setLoading(false);
      return;
    }

    const safeData = {
      ...data,
      shapes: (data.shapes ?? [])
        .filter(s => s && s.shape)
        .map(s => ({
          ...s,
          dimensions: (s.dimensions ?? []).map(d => ({
            ...d,
            dimensionValue: d?.dimensionValue === "" || d?.dimensionValue === undefined ? null : d.dimensionValue,
          })),
        })),
    };

    try {
      const res = await fetch("/api/defaultValues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(safeData),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.message || payload?.error || "Server calculation failed.");
      }
      
      const doc = payload.doc || payload;
      const total = doc?.totalCost ?? null;

      setSubmittedData(doc);
      if (typeof total === "number") {
        setBackendTotal(total);
        setValue("totalCost", total);
      } else {
        setBackendTotal(null);
        setValue("totalCost", null as any);
      }
      setCurrentPage(2);

    } catch (e: any) {
      setServerError(e?.message || "A network or server error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const onError = (err: FieldErrors) => {
    const errorKeys = Object.keys(err);
    if (!errorKeys.length) return;
    
    const firstErrorKey = errorKeys[0];

    if (PAGE_ERROR_PATHS[0].includes(firstErrorKey)) {
      setCurrentPage(0);
    } else if (PAGE_ERROR_PATHS[1].some(p => firstErrorKey.startsWith(p))) {
      setCurrentPage(1);
    } else {
      setCurrentPage(2);
    }
  };

  const handleExport = () => exportConfig(getValues);
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) =>
    importConfig(event, reset, replaceShapes, setBackendTotal);

  const progress = Math.round(((currentPage + 1) / 3) * 100);

  return {
    formMethods,
    shapeFields,
    appendShape,
    removeShape,
    shapeTypeWatch,
    currentPage,
    progress,
    backendTotal,
    loading,
    submittedData,
    serverError,
    errorList,
    handleNextPage,
    handlePrevPage,
    handleNavigateToPage,
    handleSubmit: handleSubmit(onSubmit, onError),
    handleExport,
    handleImport,
  };
}

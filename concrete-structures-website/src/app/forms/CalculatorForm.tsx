"use client";
import { useEffect, useState } from "react";
import { useForm, useFieldArray, FieldErrors } from "react-hook-form";
import { defaultValuesMap, DefaultValuesTemplate } from "@/app/forms/RHF-default-values";

import DrawBoxPopup from "../drawing/popup";

import ProjectTypeSection from "@/components/calculator-form/sections/ProjectTypeSelection";
import ProjectGeometrySection from "@/components/calculator-form/sections/ProjectGeometrySection";
import CosmeticOptionsSection from "@/components/calculator-form/sections/CosmeticOptionsSection";
import PolyLinerOptionsSection from "@/components/calculator-form/sections/PolyLinerOptionsSection";
import SlabOptionsSection from "@/components/calculator-form/sections/SlabOptionsSection";
import FootingsOptionsSection from "@/components/calculator-form/sections/FootingsOptionsSection";
import CostsSection from "@/components/calculator-form/sections/CostsSection";

import { downloadReport } from "@/components/calculator-form/utils/pdfUtils";
import { exportConfig, importConfig } from "@/components/calculator-form/utils/jsonUtils";

import { FormProvider } from "@/components/calculator-form/contexts/FormContext";
import { costData, shapeDimensionConfig } from "@/components/calculator-form/utils/constants";

// Collapsible helper 
function CollapsibleSection({
  title,
  errorPaths = [],
  defaultOpen = false,
  errors,
  children,
}: {
  title: string;
  errorPaths?: string[];
  defaultOpen?: boolean;
  errors: FieldErrors;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState<boolean>(defaultOpen);

  // find if any error exists under provided paths
  const hasError = errorPaths.some((p) => {
    const segs = p.replace(/\[(\d+)\]/g, ".$1").split(".");
    let node: any = errors;
    for (const s of segs) {
      if (!node) return false;
      node = node[s];
    }
    return !!node;
  });

  useEffect(() => {
    if (hasError) setOpen(true);
  }, [hasError]);

  return (
    <details
      data-testid={title}
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      className="mb-4 rounded-lg border border-gray-200 overflow-hidden"
    >
      <summary
        className={`cursor-pointer select-none px-4 py-3 text-sm font-medium flex items-center justify-between
        ${hasError ? "bg-red-50 text-red-700" : "bg-gray-50 text-gray-800"}
        hover:bg-gray-100`}
      >
        <span>{title}</span>
        <span className="ml-4 text-xs">{open ? "Hide" : "Show"}</span>
      </summary>
      <div className="p-4">{children}</div>
    </details>
  );
}

// Manage error messages
function collectErrorMessages(errors: FieldErrors): string[] {
  const messages: string[] = [];
  const defaultMsg = (type?: string) => {
    switch (type) {
      case "required":
        return "this field is required";
      case "min":
        return "value is too small";
      case "max":
        return "value is too large";
      case "minLength":
        return "too short";
      case "maxLength":
        return "too long";
      case "pattern":
        return "invalid format";
      case "validate":
        return "invalid value";
      default:
        return "invalid value";
    }
  };

  for (const key in errors) {
    const err: any = (errors as any)[key];
    if (!err) continue;

    if (typeof err === "object" && ("type" in err || "message" in err) && !Array.isArray(err)) {
      const msg = err.message || defaultMsg(err.type);
      messages.push(msg); 
      continue;
    }
    if (Array.isArray(err)) {
      err.forEach((child) => {
        if (!child) return;
        if (typeof child === "object" && ("type" in child || "message" in child)) {
          const msg = child.message || defaultMsg(child.type);
          messages.push(msg);
        } else {
          messages.push(...collectErrorMessages(child as FieldErrors));
        }
      });
      continue;
    }
    if (typeof err === "object") {
      messages.push(...collectErrorMessages(err as FieldErrors));
    }
  }
  return messages;
}


export default function CalculatorForm() {

  const formMethods = useForm<DefaultValuesTemplate>({
    mode: "onSubmit",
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
    formState: { errors },
  } = formMethods;

  // Pre-register fields that may be on other pages so they validate on submit
  useEffect(() => {
    register("cosmeticOptions.surfaceFinish", {
      required: "Please select a surface finish.",
    });
  }, [register]);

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

  // watches  
  const projectType = watch("projectType");
  const polyLinerWatch = watch("polyLinerOptions.polyLiner");
  const polyLinerSpecWatch = watch("polyLinerOptions.polyLinerSpec");
  const slabSteelWatch = watch("slabOptions.slabSteel");
  const footingsWatch = watch("footingsOptions.footingsRequired");
  const colouredConcreteWatch = watch("cosmeticOptions.colouredConcrete");
  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish");
  const shapesWatch = watch("shapes");
  const shapeTypeWatch = watch(shapeFields.map((_, i) => `shapes.${i}.shape`));

  // JSON I/O  
  const handleExport = () => exportConfig(getValues);
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) =>
    importConfig(event, reset, replaceShapes, setBackendTotal);

  // reset on projectType change  
  useEffect(() => {
    if (projectType) {
      reset(defaultValuesMap[projectType]);
      // Ensure surfaceFinish exists post-reset so required validator can fire
      const v = getValues("cosmeticOptions.surfaceFinish");
      if (v == null) setValue("cosmeticOptions.surfaceFinish", "");
      clearErrors(); // <-- clear all stale errors after a reset
    }
  }, [projectType, reset, getValues, setValue, clearErrors]);

  //  derived costs  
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

  // Resize dims on shape change
  useEffect(() => {
    if (!shapesWatch) return;
    shapesWatch.forEach((shape, index) => {
      const shapeType = (shapeTypeWatch && (shapeTypeWatch as any)[index]) ?? shape.shape;
      const required = shapeDimensionConfig[shapeType] || 1;
      const current = shape.dimensions?.length || 0;
      if (required !== current) {
        setValue(
          `shapes.${index}.dimensions`,
          Array.from({ length: required }, () => ({ dimensionValue: null }))
        );
      }
    });
  }, [shapesWatch, shapeTypeWatch, setValue]);

  // page-scoped error clearing helpers 
  const PAGE_ERROR_PATHS: Record<number, string[]> = {
    0: ["projectType", "shapes"],
    1: ["cosmeticOptions", "polyLinerOptions", "slabOptions", "footingsOptions"],
    2: ["costs", "minimums", "totalCost"],
  };

  function clearPageErrors(page: number) {
    clearErrors(PAGE_ERROR_PATHS[page] as any);
  }

  // page-level validators  
  async function validateGeometryPage() {
    // Clear previous geometry errors with RHF API
    clearPageErrors(0);

    let ok = true;
    const data = getValues();
    const shapes = Array.isArray(data.shapes) ? data.shapes : [];

    if (shapes.length === 0) {
      setError("shapes.0.shape" as const, { type: "required", message: "shape is required" });
      ok = false;
    }

    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i] ?? {};
      if (!s.shape) {
        setError(`shapes.${i}.shape` as const, { type: "required", message: "shape is required" });
        ok = false;
      }
      const req = s.shape ? (shapeDimensionConfig as any)[s.shape] ?? 1 : 1;
      const dims = Array.isArray(s.dimensions) ? s.dimensions : [];
      for (let j = 0; j < req; j++) {
        const dv = dims[j]?.dimensionValue;
        if (dv === null || dv === undefined || dv === "") {
          setError(`shapes.${i}.dimensions.${j}.dimensionValue` as const, {
            type: "required",
            message: "dimension is required",
          });
          ok = false;
        }
      }
    }

    if (!ok) setCurrentPage(0);
    return ok;
  }

  async function validateCosmeticsPage() {
    // Clear previous cosmetics/errors before re-validating
    clearPageErrors(1);
    const ok = await formMethods.trigger("cosmeticOptions.surfaceFinish");
    if (!ok) setCurrentPage(1);
    return ok;
  }

  // submitters  
  const onSubmit = async (data: any) => {
    setLoading(true);
    setServerError(null);

    // Extra guard: geometry required (in case user bypasses Next)
    let hasIssues = false;
    const shapes = Array.isArray(data.shapes) ? data.shapes : [];

    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i] ?? {};
      if (!s.shape) {
        setError(`shapes.${i}.shape` as const, { type: "required", message: "shape is required" });
        hasIssues = true;
      }
      const req = s.shape ? (shapeDimensionConfig as any)[s.shape] ?? 1 : 1;
      const dims = Array.isArray(s.dimensions) ? s.dimensions : [];
      for (let j = 0; j < req; j++) {
        const dv = dims[j]?.dimensionValue;
        if (dv === null || dv === undefined || dv === "") {
          setError(`shapes.${i}.dimensions.${j}.dimensionValue` as const, {
            type: "required",
            message: "dimension is required",
          });
          hasIssues = true;
        }
      }
    }

    // Extra guard: cosmetic surface finish required
    const cosmeticOk = await formMethods.trigger("cosmeticOptions.surfaceFinish");
    if (!cosmeticOk) {
      hasIssues = true;
      setCurrentPage(1);
    }

    if (hasIssues) {
      setLoading(false);
      return;
    }

    const safeData = {
      ...data,
      shapes: shapes
        .filter((s: any) => s && s.shape)
        .map((s: any) => ({
          ...s,
          dimensions: (Array.isArray(s.dimensions) ? s.dimensions : []).map((d: any) => ({
            ...d,
            dimensionValue:
              d?.dimensionValue === "" || d?.dimensionValue === undefined ? null : d.dimensionValue,
          })),
        })),
    };

    let createdDoc: any;
    try {
      const res = await fetch("/api/defaultValues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(safeData),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          payload?.message ||
          payload?.error ||
          "The server could not calculate costs for the provided shapes.";
        setServerError(msg);
        setLoading(false);
        return;
      }
      createdDoc = payload;
    } catch (e: any) {
      setServerError(e?.message || "Network/Server error during submission.");
      setLoading(false);
      return;
    }

    const total = createdDoc?.doc?.totalCost ?? null;
    setSubmittedData(createdDoc?.doc || createdDoc);

    if (typeof total === "number") {
      setBackendTotal(total);
      setValue("totalCost", total);
    } else {
      setBackendTotal(null);
      setValue("totalCost", null as any);
    }
    setLoading(false);
    setCurrentPage(2);
  };

  const onError = (err: FieldErrors) => {
    const list = collectErrorMessages(err);
    const first = list[0] || "";
    if (/^(projectType|shapes)/.test(first)) setCurrentPage(0);
    else if (/^(cosmeticOptions|polyLinerOptions|slabOptions|footingsOptions)/.test(first))
      setCurrentPage(1);
    else setCurrentPage(2);
  };

  // Main UI
  const sections = [
    { id: "project-type", label: "Project Type", page: 0 },
    { id: "project-geometry", label: "Project Geometry", page: 0 },
    { id: "cosmetic-options", label: "Cosmetic Options", page: 1 },
    { id: "polyliner-options", label: "Poly Liner Options", page: 1 },
    { id: "slab-options", label: "Slab Options", page: 1 },
    { id: "footings-options", label: "Footings Options", page: 1 },
    { id: "costs", label: "Costs", page: 2 },
  ];

  return (
    <div className="flex">
      {/* Top navbar */}
      <nav className="fixed top-0 left-0 w-full h-14 bg-black text-white flex items-center justify-between px-6 shadow-md z-50">
        <div className="flex flex-col leading-tight">
          <h1 className="text-lg font-bold">Concrete Structures</h1>
          <span className="text-xs text-gray-300"></span>
        </div>
        <div className="flex space-x-4">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={async () => {
                // Disallow skipping forward unless current page validations pass
                if (s.page > currentPage) {
                  let ok = true;
                  if (currentPage === 0) ok = await validateGeometryPage();
                  else if (currentPage === 1) ok = await validateCosmeticsPage();
                  if (!ok) return; // block forward navigation if invalid
                }
                setCurrentPage(s.page);
              }}
              className={`text-sm transition-colors ${
                currentPage === s.page ? "text-blue-400" : "hover:text-gray-300"
              }`}
            >
              {s.label}
            </button>
          ))}
          <DrawBoxPopup>
            {({ open }) => (
              <button
                type="button"
                onClick={open}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm"
              >
                Open drawing tool
              </button>
            )}
          </DrawBoxPopup>
        </div>
      </nav>

      {/* Main content */}
     <div className="w-full min-h-screen bg-white flex items-center justify-center pt-14 transition-colors duration-700">
  <form
    onSubmit={handleSubmit(onSubmit, onError)}
    className="w-full max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg"
  >
    {/* Progress bar wrapper */}
    <div className="w-full bg-gray-200 h-3 rounded-full mb-6">
      <div
        className="h-3 bg-green-600 rounded-full transition-all duration-300"
        style={{ width: `${((currentPage + 1) / 3) * 100}%` }}
      ></div>
    </div>
          {/* Server error */}
          {serverError && (
            <div className="mb-4 p-3 border border-red-400 bg-red-50 text-red-700 rounded">
              <p className="font-semibold">Server error</p>
              <p className="text-sm">{serverError}</p>
            </div>
          )}

          {/* Error panel */}
          {errorList.length > 0 && (
            <div className="mb-4 p-3 border border-red-400 bg-red-50 text-red-700 rounded">
              <p className="font-semibold mb-1">Please fix the following:</p>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {errorList.map((msg, i) => (
                  <li key={i}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          <FormProvider formMethods={formMethods}>
            {currentPage === 0 && (
              <>
                <CollapsibleSection title="Project Type" errorPaths={["projectType"]} errors={errors}>
                  <ProjectTypeSection />
                </CollapsibleSection>

                <CollapsibleSection title="Project Geometry" errorPaths={["shapes"]} errors={errors}>
                  <ProjectGeometrySection
                    fields={shapeFields}
                    append={appendShape}
                    remove={removeShape}
                    shapeTypeWatch={shapeTypeWatch}
                  />
                </CollapsibleSection>
              </>
            )}

            {currentPage === 1 && (
              <>
                <CollapsibleSection
                  title="Cosmetic Options"
                  errorPaths={["cosmeticOptions.surfaceFinish", "cosmeticOptions.colouredConcrete"]}
                  errors={errors}
                >
                  <CosmeticOptionsSection />
                </CollapsibleSection>

                <CollapsibleSection title="Poly Liner Options" errorPaths={["polyLinerOptions.polyLiner", "polyLinerOptions.polyLinerSpec"]} errors={errors}>
                  <PolyLinerOptionsSection />
                </CollapsibleSection>

                <CollapsibleSection title="Slab Options" errorPaths={["slabOptions"]} errors={errors}>
                  <SlabOptionsSection />
                </CollapsibleSection>

                <CollapsibleSection title="Footings Options" errorPaths={["footingsOptions"]} errors={errors}>
                  <FootingsOptionsSection />
                </CollapsibleSection>
              </>
            )}

            {currentPage === 2 && (
              <>
                <CollapsibleSection title="Costs" errorPaths={["totalCost", "costs", "minimums"]} defaultOpen={true} errors={errors}>
                  <CostsSection />
                  <div className="mt-6">
                    <label htmlFor="backend-total" className="block text-sm font-medium text-gray-700 mb-1">
                      Total Cost
                    </label>
                    <input
                      data-testid="backend-total"
                      id="backend-total"
                      type="text"
                      readOnly
                      value={backendTotal !== null ? String(backendTotal) : ""}
                      className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-700 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center space-x-4 mt-4">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg shadow hover:bg-green-700"
                    >
                      Export as JSON
                    </button>

                    <button
                      type="button"
                      onClick={() => document.getElementById("json-upload")?.click()}
                      className="px-4 py-2 bg-gray-600 text-white font-medium rounded-lg shadow hover:bg-gray-700"
                    >
                      Import from JSON
                    </button>

                    <input type="file" id="json-upload" accept=".json" onChange={handleImport} className="hidden" />
                  </div>
                </CollapsibleSection>
              </>
            )}
          </FormProvider>

          {/* Bottom nav */}
          <div className="flex justify-between mt-6">
            {currentPage > 0 && (
              <button
                type="button"
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Back
              </button>
            )}

            {currentPage < 2 ? (
              <button
                type="button"
                data-testid="next-button"
                onClick={async () => {
                  if (currentPage === 0) {
                    const ok = await validateGeometryPage();
                    if (ok) {
                      clearPageErrors(1); // proactively clear next page errors
                      setCurrentPage(1);
                    }
                  } else if (currentPage === 1) {
                    const ok = await validateCosmeticsPage();
                    if (ok) {
                      clearPageErrors(2); // proactively clear next page errors
                      setCurrentPage(2);
                    }
                  }
                }}
                className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Next
              </button>
            ) : (
              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="submit"
                  data-testid="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 disabled:bg-gray-400"
                >
                  {loading ? "Calculating…" : "Submit"}
                </button>

                {submittedData && (
                  <button
                    type="button"
                    onClick={() => downloadReport(submittedData)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Download Report
                  </button>
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

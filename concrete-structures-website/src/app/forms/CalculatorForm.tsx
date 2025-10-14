"use client";
import { FormProvider } from "@/components/calculator-form/contexts/FormContext";
import { useCalculatorForm } from "./useCalculatorForm";
import { downloadReport } from "@/components/calculator-form/utils/pdfUtils";

import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import DrawBoxPopup from "../drawing/popup";

import ProjectTypeSection from "@/components/calculator-form/sections/ProjectTypeSelection";
import ProjectGeometrySection from "@/components/calculator-form/sections/ProjectGeometrySection";
import CosmeticOptionsSection from "@/components/calculator-form/sections/CosmeticOptionsSection";
import PolyLinerOptionsSection from "@/components/calculator-form/sections/PolyLinerOptionsSection";
import SlabOptionsSection from "@/components/calculator-form/sections/SlabOptionsSection";
import FootingsOptionsSection from "@/components/calculator-form/sections/FootingsOptionsSection";
import CostsSection from "@/components/calculator-form/sections/CostsSection";

const SECTIONS = [
  { id: "project-selection", label: "Project Selection", page: 0 },
  { id: "project-options", label: "Project Options", page: 1 },
  { id: "costs", label: "Costs", page: 2 },
];

function ServerErrorDisplay({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <div className="mb-4 p-3 border border-red-400 bg-red-50 text-red-700 rounded">
      <p className="font-semibold">Server Error</p>
      <p className="text-sm">{error}</p>
    </div>
  );
}

function ValidationErrorDisplay({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <div className="mb-4 p-3 border border-red-400 bg-red-50 text-red-700 rounded">
      <p className="font-semibold mb-1">Please fix the following:</p>
      <ul className="list-disc pl-5 space-y-1 text-sm">
        {errors.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}

export default function CalculatorForm() {
  const {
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



  // page-scoped error clearing helpers 
  const PAGE_ERROR_PATHS: Record<number, string[]> = {
    0: ["projectType", "shapes"],
    1: ["cosmeticOptions", "polyLinerOptions", "slabOptions", "footingsOptions"],
    2: ["costs", "minimums", "totalCost"],
  };

  function clearPageErrors(page: number) {
    clearErrors(PAGE_ERROR_PATHS[page] as any);
  }

  async function validateGeometryPage() {
  clearPageErrors(0);

  const ok = await formMethods.trigger("shapes"); // <-- runs min, required, etc.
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
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 w-full h-14 bg-black text-white flex items-center justify-between px-6 shadow-md z-50">
        <div className="flex flex-col leading-tight">
          <h1 className="text-lg font-bold">Concrete Structures</h1>
        </div>
        <div className="flex items-center space-x-4">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleNavigateToPage(s.page)}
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
                Open Drawing Tool
              </button>
            )}
          </DrawBoxPopup>
        </div>
      </nav>

      {/* Main Content */}
      <div className="w-full min-h-screen bg-white flex items-center justify-center pt-14 transition-colors duration-700">
        <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg">
          {/* Progress Bar */}
          <div className="flex items-center gap-x-3 mb-6">
            <div className="w-full bg-gray-200 h-3 rounded-full">
              <div
                className="h-3 bg-green-600 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-gray-700">{Math.round(progress)}%</span>
          </div>

          <ServerErrorDisplay error={serverError} />
          <ValidationErrorDisplay errors={errorList} />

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
                <CollapsibleSection
                  title="Poly Liner Options"
                  errorPaths={["polyLinerOptions.polyLiner", "polyLinerOptions.polyLinerSpec"]}
                  errors={errors}
                >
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
              <CollapsibleSection
                title="Costs & Actions"
                errorPaths={["totalCost", "costs", "minimums"]}
                defaultOpen={true}
                errors={errors}
              >
                <CostsSection />
                <div className="mt-6">
                  <label htmlFor="backend-total" className="block text-sm font-medium text-gray-700 mb-1">
                    Total Cost
                  </label>
                  <input
                    id="backend-total"
                    type="text"
                    readOnly
                    value={backendTotal !== null ? String(backendTotal) : ""}
                    className="w-full p-2 border border-gray-300 rounded-md bg-gray-100"
                  />
                </div>
                <div className="flex items-center space-x-4 mt-4">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg shadow hover:bg-green-700"
                  >
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById("json-upload")?.click()}
                    className="px-4 py-2 bg-gray-600 text-white font-medium rounded-lg shadow hover:bg-gray-700"
                  >
                    Import JSON
                  </button>
                  <input type="file" id="json-upload" accept=".json" onChange={handleImport} className="hidden" />
                </div>
              </CollapsibleSection>
            )}
          </FormProvider>

          {/* Bottom Navigation */}
          <div className="flex justify-between mt-6">
            <div>
              {currentPage > 0 && (
                <button
                  type="button"
                  onClick={handlePrevPage}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Back
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {currentPage < 2 ? (
                <button
                  type="button"
                  onClick={handleNextPage}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {currentPage === 0 ? "Next" : "Review Quote"}
                </button>
              ) : (
                <>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 disabled:bg-gray-400"
                  >
                    {loading ? "Calculating…" : "Calculate Final Quote"}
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
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

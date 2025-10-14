"use client";
import { useEffect } from "react";
import { useForm, useFieldArray, FieldErrors } from "react-hook-form";
import { FormProvider } from "../../components/calculator-form/contexts/FormContext";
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
import { collectErrorMessages } from "@/components/calculator-form/utils/errorUtils";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";

import { useFormState } from "./hooks/useFormState";
import { useFormCalculations } from "./hooks/useFormCalculations";
import { useFormValidation } from "./hooks/useFormValidation";
import { useFormApi } from "./hooks/useFormApi";

/**
 * The main component for the concrete calculator form.
 * It's a multi-page form that allows users to configure a concrete project and calculate the cost.
 * This component uses several custom hooks to manage its state and logic:
 * - `useFormState`: Manages the local state of the form (e.g., current page, loading status).
 * - `useFormCalculations`: Handles all derived cost calculations.
 * - `useFormValidation`: Manages the validation logic for the multi-page form.
 * - `useFormApi`: Handles the form submission process to the backend API.
 *
 * @returns The rendered calculator form component.
 */
export default function CalculatorForm() {
  const formMethods = useForm<DefaultValuesTemplate>({
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUnregister: false,
  });

  const {
    watch,
    reset,
    setValue,
    control,
    getValues,
    handleSubmit,
    clearErrors,
    formState: { errors },
  } = formMethods;

  const {
    fields: shapeFields,
    append: appendShape,
    remove: removeShape,
    replace: replaceShapes,
  } = useFieldArray({ control, name: "shapes" });

  const {
    currentPage,
    setCurrentPage,
    backendTotal,
    setBackendTotal,
    loading,
    setLoading,
    submittedData,
    setSubmittedData,
    serverError,
    setServerError,
  } = useFormState();

  useFormCalculations(formMethods);
  const { validateGeometryPage, validateCosmeticsPage, clearPageErrors } = useFormValidation(setCurrentPage, formMethods);
  const { onSubmit } = useFormApi({ setLoading, setServerError, setSubmittedData, setBackendTotal, setCurrentPage, formMethods });

  const errorList = collectErrorMessages(errors as FieldErrors);
  const projectType = watch("projectType");
  const shapeTypeWatch = watch(shapeFields.map((_, i) => `shapes.${i}.shape`));

  // JSON I/O
  const handleExport = () => exportConfig(getValues);
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) =>
    importConfig(event, reset, replaceShapes, setBackendTotal);

  // Reset on projectType change
  useEffect(() => {
    if (projectType) {
      reset(defaultValuesMap[projectType]);
      const v = getValues("cosmeticOptions.surfaceFinish");
      if (v == null) setValue("cosmeticOptions.surfaceFinish", "");
      clearErrors();
    }
  }, [projectType, reset, getValues, setValue, clearErrors]);

  const onError = (err: FieldErrors) => {
    const list = collectErrorMessages(err);
    const first = list[0] || "";
    if (/^(projectType|shapes)/.test(first)) setCurrentPage(0);
    else if (/^(cosmeticOptions|polyLinerOptions|slabOptions|footingsOptions)/.test(first))
      setCurrentPage(1);
    else setCurrentPage(2);
  };

  const sections = [
    { id: "project-type", label: "Project Type", page: 0 },
    { id: "project-options", label: "Project Options", page: 1 },
    { id: "costs", label: "Costs", page: 2 },
  ];

  return (
    <FormProvider formMethods={formMethods}>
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
                  if (s.page > currentPage) {
                    let ok = true;
                    if (currentPage === 0) ok = await validateGeometryPage();
                    else if (currentPage === 1) ok = await validateCosmeticsPage();
                    if (!ok) return;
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
            <div className="flex items-center mb-6">
              <div className="w-full bg-gray-200 h-3 rounded-full">
                <div
                  className="h-3 bg-green-600 rounded-full transition-all duration-300"
                  style={{ width: `${((currentPage + 1) / 3) * 100}%` }}
                ></div>
              </div>
              <span className="ml-4 text-sm font-medium text-gray-700">
                {`${Math.round(((currentPage + 1) / 3) * 100)}%`}
              </span>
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
                  onClick={async () => {
                    if (currentPage === 0) {
                      const ok = await validateGeometryPage();
                      if (ok) {
                        clearPageErrors(1);
                        setCurrentPage(1);
                      }
                    } else if (currentPage === 1) {
                      const ok = await validateCosmeticsPage();
                      if (ok) {
                        clearPageErrors(2);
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
    </FormProvider>
  );
}

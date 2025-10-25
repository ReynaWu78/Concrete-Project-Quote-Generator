"use client";
import React from 'react';
import { useEffect } from "react";
import { useForm, useFieldArray, FieldErrors } from "react-hook-form";
import { FormProvider } from "../../components/calculator-form/contexts/FormContext";
import { defaultValuesMap, DefaultValuesTemplate } from "@/app/forms/RHF-default-values";
import { toast } from 'sonner';
import { CheckCircle } from 'lucide-react';

import NavigationBar from "@/components/layout/NavigationBar";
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

import { useState } from "react";

import { Download } from 'lucide-react';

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
  const [isReportPopUpOpen, setIsReportPopUpOpen] = useState(false);
  const { validateGeometryPage, validateCosmeticsPage, clearPageErrors } = useFormValidation(setCurrentPage, formMethods);
  const { onSubmit } = useFormApi({ setLoading, setServerError, setSubmittedData, setBackendTotal, setCurrentPage, formMethods });

  const errorList = collectErrorMessages(errors as FieldErrors);
  const projectType = watch("projectType");
  const shapeTypeWatch = watch(shapeFields.map((_, i) => `shapes.${i}.shape`));

  // JSON I/O
  const handleExport = () => {
    exportConfig(getValues);
    toast.success("Configuration exported successfully!", { icon: React.createElement(CheckCircle, { style: { color: 'green' } }) });
  };
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    importConfig(event, reset, replaceShapes, setBackendTotal);
    toast.success("Configuration imported successfully!", { icon: React.createElement(CheckCircle, { style: { color: 'green' } }) });
  };

  // Reset on projectType change
  useEffect(() => {
    if (!projectType) return;
    const shapes = getValues("shapes");
    if (Array.isArray(shapes) && shapes.length > 0) {
      clearErrors();
      const v = getValues("cosmeticOptions.surfaceFinish");
      reset(defaultValuesMap[projectType])
      if (v == null) {
        setValue("cosmeticOptions.surfaceFinish", "");
      } else {
        setValue("cosmeticOptions.surfaceFinish", v);
      }
      setValue("shapes", shapes);
      return;
    }

    reset(defaultValuesMap[projectType]);
    const v = getValues("cosmeticOptions.surfaceFinish");
    if (v == null) setValue("cosmeticOptions.surfaceFinish", "");
    clearErrors();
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
        <NavigationBar
          sections={sections}
          currentPage={currentPage}
          validateGeometryPage={validateGeometryPage}
          validateCosmeticsPage={validateCosmeticsPage}
          setCurrentPage={setCurrentPage}
        />

        {/* Main content */}
        <div className="w-full min-h-screen bg-gray-200 flex items-start justify-center pt-32 transition-colors duration-700">
          <form
            onSubmit={handleSubmit(onSubmit, onError)}
            className="w-full max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg"
          >
            {/* Progress bar wrapper */}
            <div className="w-full bg-gray-200 h-3 rounded-full mb-6" data-testid="progress-bar-container">
              <div
                data-testid="progress-bar-fill"
                className="h-3 bg-green-600 rounded-full transition-all duration-300"
                style={{ width: `${(currentPage + 1) * 33.33}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span data-testid="progress-percentage" className="text-sm font-medium text-gray-700">
                {Math.round((currentPage + 1) * 33.33)}%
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
              {/* Autofill from JSON (page 0) */}
              <div className="flex items-center justify-center mb-6">
                <button
                  type="button"
                  onClick={() => document.getElementById("json-upload")?.click()}
                  className="px-4 py-2 bg-gray-600 text-white font-medium rounded-lg shadow hover:bg-gray-700"
                >
                  Autofill form with JSON import
                </button>

                {/* Hidden file input used by the button above */}
                <input
                  type="file"
                  id="json-upload"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />

              </div>
                <CollapsibleSection title="Project Type*" errorPaths={["projectType"]} errors={errors}>
                  <ProjectTypeSection />
                </CollapsibleSection>

                <CollapsibleSection title="Project Geometry*" errorPaths={["shapes"]} errors={errors}>
                  <ProjectGeometrySection
                    fields={shapeFields}
                    append={appendShape}
                    remove={removeShape}
                    shapeTypeWatch={shapeTypeWatch}
                  />
                </CollapsibleSection>
                <div className="flex justify-center mt-6">
                  <p className="text-sm text-gray-500 italic text-center">
                    * indicates a required field
                  </p>
                </div>

              </>

              

            )}

            {currentPage === 1 && (
              <>
                <CollapsibleSection
                  title="Cosmetic Options*"
                  errorPaths={["cosmeticOptions.surfaceFinish", "cosmeticOptions.colouredConcrete"]}
                  errors={errors}
                >
                  <CosmeticOptionsSection />
                </CollapsibleSection>

                <CollapsibleSection title="Poly Liner Options (Optional)" errorPaths={["polyLinerOptions.polyLiner", "polyLinerOptions.polyLinerSpec"]} errors={errors}>
                  <PolyLinerOptionsSection />
                </CollapsibleSection>

                <CollapsibleSection title="Slab Options (Optional)" errorPaths={["slabOptions"]} errors={errors}>
                  <SlabOptionsSection />
                </CollapsibleSection>

                <CollapsibleSection title="Footings Options (Optional)" errorPaths={["footingsOptions"]} errors={errors}>
                  <FootingsOptionsSection />
                </CollapsibleSection>

                <div className="flex justify-center mt-6">
                  <p className="text-sm text-gray-500 italic text-center">
                    * indicates a required field
                  </p>
                </div>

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
                      className="w-full p-2 border border-gray-100 rounded-md bg-gray-100 text-gray-700 focus:ring-2 focus:ring-blue-500"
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
                  data-testid="next-button"
                  onClick={async () => {
                    if (currentPage === 0) {
                      const ok = await validateGeometryPage();
                      if (ok) {
                        clearPageErrors(1);
                        setCurrentPage(1);
                      }
                    }
                    else if (currentPage === 1) {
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
                    data-testid="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 disabled:bg-gray-400"
                  >
                    {loading ? "Calculating…" : "Submit"}
                  </button>

                  {submittedData && (
                    <>
                      {/* Main Download Button */}
                      <button
                        type="button"
                        data-testid="report"
                        onClick={() => setIsReportPopUpOpen(true)}
                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700 flex items-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Download Report
                      </button>

                      {/* Pop Up */}
                      {isReportPopUpOpen && (
                        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                          <div className="bg-white p-6 rounded-xl shadow-lg max-w-sm w-full text-center">
                            <h3 className="text-lg font-semibold mb-4">Choose Report Type</h3>
                            <div className="flex flex-col items-center space-y-3">
                              <button
                                type="button"
                                onClick={() => {
                                  downloadReport(submittedData, "contractor");
                                  toast.success("Contractor report downloaded successfully!", { icon: React.createElement(CheckCircle, { style: { color: 'green' } }) });
                                  setIsReportPopUpOpen(false);
                                }}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 w-52 justify-center"
                              >
                                <Download className="h-4 w-4" />
                                Contractor Report
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  downloadReport(submittedData, "customer");
                                  toast.success("Homeowner report downloaded successfully!", { icon: React.createElement(CheckCircle, { style: { color: 'green' } }) });
                                  setIsReportPopUpOpen(false);
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 w-52 justify-center"
                              >
                                <Download className="h-4 w-4" />
                                Homeowner Report
                              </button>

                              <button
                                type="button"
                                onClick={() => setIsReportPopUpOpen(false)}
                                className="mt-2 text-gray-500 hover:text-gray-700 text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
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

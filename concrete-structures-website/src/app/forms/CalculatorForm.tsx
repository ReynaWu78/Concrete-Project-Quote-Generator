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
    handleExport,
    handleImport,
  } = useCalculatorForm();

  const { errors } = formMethods.formState;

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

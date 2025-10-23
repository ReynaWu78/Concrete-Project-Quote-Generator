/**
 * @file This file contains the useFormApi custom hook, which is responsible for handling the form submission process.
 * This includes sending the data to the backend API, and managing loading, error, and success states.
 */
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values';
import { shapeDimensionConfig } from '@/components/calculator-form/utils/constants';
import { toast } from 'sonner';
import { CheckCircle } from 'lucide-react';

interface UseFormApiProps {
  setLoading: (loading: boolean) => void;
  setServerError: (error: string | null) => void;
  setSubmittedData: (data: any) => void;
  setBackendTotal: (total: number | null) => void;
  setCurrentPage: (page: number) => void;
  formMethods: UseFormReturn<DefaultValuesTemplate>;
}

/**
 * Custom hook for handling form API submissions.
 * It encapsulates the logic for data validation, sending data to the backend,
 * and managing UI state like loading and errors.
 *
 * @param {UseFormApiProps} props - Props containing state setters and form methods.
 * @returns {{onSubmit: (data: any) => Promise<void>}} - An object with the submit handler.
 */
export function useFormApi({
  setLoading,
  setServerError,
  setSubmittedData,
  setBackendTotal,
  setCurrentPage,
  formMethods,
}: UseFormApiProps) {
  const { trigger, setError, setValue } = formMethods;

  /**
   * Form submission handler.
   * Validates shapes and cosmetic options, sends sanitized data to the API,
   * and handles success or error responses by updating the form's state.
   *
   * @param {any} data - The raw data from the form submission.
   */
  const onSubmit = async (data: any) => {
    setLoading(true);
    setServerError(null);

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

    const cosmeticOk = await trigger("cosmeticOptions.surfaceFinish");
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
      toast.success('Form submitted successfully!', {
        icon: React.createElement(CheckCircle, { style: { color: 'green', marginRight: 20 } }),
        id: 'form-submission-success',
        duration: 5000,
      });
    } else {
      setBackendTotal(null);
      setValue("totalCost", null as any);
    }
    setLoading(false);
    setCurrentPage(2);
  };

  return { onSubmit };
}

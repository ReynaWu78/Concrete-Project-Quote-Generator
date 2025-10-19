/**
 * @file This file contains the useFormState custom hook, which manages the local state of the CalculatorForm component.
 * This includes the current page, backend total, loading status, submitted data, and any server errors.
 */
import { useState } from 'react';

/**
 * Custom hook to manage the local state of the CalculatorForm.
 * This hook centralizes the state management for the form's UI,
 * such as pagination, loading states, and server responses.
 *
 * @returns An object containing state variables and their setters.
 */
export function useFormState() {
  const [currentPage, setCurrentPage] = useState(0);
  const [backendTotal, setBackendTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  return {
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
  };
}

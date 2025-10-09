/**
 * FormContext - React Context for sharing React Hook Form methods across components
 * This context provides a centralized way to share form state and methods from React Hook Form
 * across multiple components in the calculator form without prop drilling. It's specifically
 * designed to work with the concrete cost calculator form but uses generics for type safety.
 */

import { createContext, useContext, ReactNode } from 'react';
import {
  UseFormRegister,
  UseFormWatch,
  FieldErrors,
  UseFormSetValue,
  UseFormGetValues,
  Control,
  UseFormReturn,
  FieldValues,
} from 'react-hook-form';

/**
 * Interface defines the shape of the form context value
 * This interface wraps the essential React Hook Form methods that need to be accessible across different form components. It uses generics to maintain type safety while allowing flexibility for different form schemas.
 * 
 * TFormValues - The form values type extending FieldValues
 */
interface FormContextType<TFormValues extends FieldValues> {
  /** Function to register form fields with validation rules */
  register: UseFormRegister<TFormValues>;

  /** Function to watch form field values for reactive updates */
  watch: UseFormWatch<TFormValues>;

  /** Object containing field validation errors */
  errors: FieldErrors<TFormValues>;

  /** Function to programmatically set field values */
  setValue: UseFormSetValue<TFormValues>;

  /** Function to get current form values */
  getValues: UseFormGetValues<TFormValues>;

  /** Control object for managing form state and validation */
  control: Control<TFormValues>;
}

/**
 * React Context for form state management
 * Creates a context that can hold form methods and state. Uses 'any' as fallback type to maintain flexibility while still providing type safety through the useFormContext hook and FormProvider component.
 */
const FormContext = createContext<FormContextType<any> | undefined>(undefined);

/**
 * Custom hook for accessing form context
 * Provides type-safe access to the form context and includes error * handling to ensure the hook is only used within a FormProvider, preventing runtime errors from accessing undefined context.
 *
 * TFormValues - The form values type extending FieldValues
 * @returns {FormContextType<TFormValues>} The form context containing all form methods
 * @throws {Error} When used outside of a FormProvider
 */
export const useFormContext = <TFormValues extends FieldValues>() => {
  const context = useContext(FormContext) as FormContextType<TFormValues> | undefined;

  // Provide helpful error message if context is not available
  if (!context) {
    throw new Error('useFormContext must be used within a FormProvider');
  }

  return context;
};

/**
 * Props interface for the FormProvider component
 *
 * @template TFormValues - The form values type extending FieldValues
 */
interface FormProviderProps<TFormValues extends FieldValues> {
  /** Child components that will have access to the form context */
  children: ReactNode;

  /** The complete form methods object returned by useForm hook */
  formMethods: UseFormReturn<TFormValues>;
}

/**
 * FormProvider Component - Context Provider for React Hook Form
 * This component wraps child components and provides them with access to form state and methods through React Context. It extracts the necessary methods from the useForm return object and makes them available to all child components.
 *
 * @template TFormValues - The form values type extending FieldValues
 * @param {FormProviderProps<TFormValues>} props - The component props
 * @returns {JSX.Element} Provider component wrapping children
 */
export function FormProvider<TFormValues extends FieldValues>({
  children,
  formMethods,
}: FormProviderProps<TFormValues>) {
  // Extract the necessary methods from the useForm return object
  const {
    register,
    watch,
    formState: { errors },
    setValue,
    getValues,
    control
  } = formMethods;

  // Create the context value object with all required form methods
  const value: FormContextType<TFormValues> = {
    register,
    watch,
    errors,
    setValue,
    getValues,
    control,
  };

  // Provide the context value to all child components
  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}
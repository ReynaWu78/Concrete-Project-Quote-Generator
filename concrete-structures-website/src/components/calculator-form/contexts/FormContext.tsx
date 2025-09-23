import { createContext, useContext, ReactNode } from 'react';
import {
  UseFormRegister,
  UseFormWatch,
  FieldErrors,
  UseFormSetValue,
  UseFormGetValues,
  Control,
  UseFormReturn,
  FieldValues, // Import this for the generic base type
} from 'react-hook-form';

// Make the interface generic (TFormValues extends the base FieldValues from react-hook-form)
interface FormContextType<TFormValues extends FieldValues> {
  register: UseFormRegister<TFormValues>;
  watch: UseFormWatch<TFormValues>;
  errors: FieldErrors<TFormValues>;
  setValue: UseFormSetValue<TFormValues>;
  getValues: UseFormGetValues<TFormValues>;
  control: Control<TFormValues>;
  // Add more methods if needed
}

// Create the context with generics
const FormContext = createContext<FormContextType<any> | undefined>(undefined); // 'any' as fallback

// Custom hook: Now generic, with a default type if not specified
export const useFormContext = <TFormValues extends FieldValues>() => {
  const context = useContext(FormContext) as FormContextType<TFormValues> | undefined;
  if (!context) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
};

// Provider: Also generic to match the form type
export function FormProvider<TFormValues extends FieldValues>({
  children,
  formMethods,
}: {
  children: ReactNode;
  formMethods: UseFormReturn<TFormValues>;
}) {
  const { register, watch, formState: { errors }, setValue, getValues, control } = formMethods;

  const value: FormContextType<TFormValues> = {
    register,
    watch,
    errors,
    setValue,
    getValues,
    control,
  };

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}
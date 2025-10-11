import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import SlabOptionsSection from '@/components/calculator-form/sections/SlabOptionsSection';

type FormValues = {
  slabOptions: {
    slabPump: boolean;
    slabThickness: number;
    slabSteel: boolean;
    concreteSpec: string;
  }
}

function WithFormProvider({ children }: { children: React.ReactNode }) {
  const methods = useForm<FormValues>({
    defaultValues: {
      slabOptions: {
        slabPump: false,
        slabThickness: 100,
        slabSteel: false,
        concreteSpec: 'N25'
      },
    },
  })
  return (
    <RenamedProvider {...methods}>
      <ProjectFormProvider<FormValues> formMethods={methods}>
        {children}
      </ProjectFormProvider>
    </RenamedProvider>
  );
}

describe('SlabOptionsSection', () => {

  
  it('render my component', () => {
    render(<WithFormProvider><SlabOptionsSection /></WithFormProvider>);
    expect(screen.getByText('Slab Options')).toBeInTheDocument();
  });

  it('Find the slab-pump required text', () => {
    render(<WithFormProvider><SlabOptionsSection /></WithFormProvider>);
    expect(screen.getByRole('checkbox', {name: /pump required/i})).not.toBeChecked();
  });
});
  


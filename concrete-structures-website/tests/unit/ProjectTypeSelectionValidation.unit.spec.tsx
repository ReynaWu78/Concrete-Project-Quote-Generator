import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import ProjectTypeSection from '@/components/calculator-form/sections/ProjectTypeSelection';

type FormValues = {
  projectType: string
}

function WithFormProvider({ children }: { children: React.ReactNode }) {
    const methods = useForm<FormValues>({
      defaultValues: {
        projectType: 'Path'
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

/**
 * Test suite for the Project Type Selection component.
 * Tests the functionality of the project type dropdown selector.
 */
describe('ProjectTypeSelection', () => {
    beforeEach(() => {
        render(<WithFormProvider><ProjectTypeSection /></WithFormProvider>);
    })

    /**
     * Test: Project type dropdown value change
     * Verifies that:
     * - The dropdown initially has the default value "Path"
     * - Selecting "Patio" from the dropdown updates the value correctly
     */
    it('Changing the value of Project Type', async () => {
        const user = userEvent.setup();
        const dropdown = screen.getByRole('combobox');
        expect(dropdown).toHaveValue("Path");

        await user.selectOptions(dropdown, "Patio");
        expect(dropdown).toHaveValue("Patio");
    })
})
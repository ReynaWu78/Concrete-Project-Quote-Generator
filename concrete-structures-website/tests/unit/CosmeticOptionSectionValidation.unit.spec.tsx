import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import CosmeticOptionSection from '@/components/calculator-form/sections/CosmeticOptionsSection';

type FormValues = {
  colouredConcrete: boolean,
  surfaceFinish: string
}

function WithFormProvider({ children }: { children: React.ReactNode }) {
    const methods = useForm<FormValues>({
      defaultValues: {
        colouredConcrete: false,
        surfaceFinish: ""
      },
    })
    return (
      <RenamedProvider {...methods}>
        <ProjectFormProvider<FormValues> formMethods={methods}>
          <form onSubmit={methods.handleSubmit(vi.fn())}>
            {children}
            <button type="submit">Submit</button>
          </form>
        </ProjectFormProvider>
      </RenamedProvider>
    );
}

/**
 * Test suite for the Cosmetic Options Section component.
 * Tests the functionality of cosmetic concrete options including coloured concrete
 * checkbox and surface finish selection.
 */
describe('CosmeticOptionSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><CosmeticOptionSection /></WithFormProvider>)
    });

    /**
     * Test: Component renders correctly
     * Verifies that the "Cosmetic Options" heading is present in the document.
     */
    it('render my component', () => {
        expect(screen.getByText(/Cosmetic Options/i)).toBeInTheDocument();
    });

    /**
     * Test: Coloured Concrete checkbox functionality
     * Verifies that:
     * - The checkbox starts in an unchecked state
     * - Clicking the checkbox toggles it to checked state
     */
    it('Checking Coloured Concrete validity', async () => {
        const user = userEvent.setup();

        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).not.toBeChecked();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();
    });

    /**
     * Test: Information tooltip visibility on hover
     * Verifies that:
     * - The tooltip text exists in the document
     * - The tooltip is initially invisible (opacity-0)
     * - Hovering over the info icon makes the tooltip visible (group-hover:opacity-100)
     * - Unhovering returns the tooltip to invisible state
     */
    it('Hoving over information button makes info appear', async () => {
        const user = userEvent.setup();
        const tip = screen.getByText(/Choose the surface finish/i);
        expect(tip).toBeInTheDocument();

        //tip will be invisible but is still there
        expect(tip).toHaveClass('opacity-0');
        expect(tip).not.toHaveClass('opacity-100');

        //hover over the icon
        const icon = screen.getByTestId('tip-icon');
        await user.hover(icon);

        //Should now be visible
        expect(tip).toHaveClass('group-hover:opacity-100');

        //back to 0
        await user.unhover(icon);
        expect(tip).toHaveClass('opacity-0');
    });

    /**
     * Test: Surface finish dropdown selection
     * Verifies that:
     * - The combobox (dropdown) is rendered
     * - The initial value is empty
     * - Selecting "Trowelled" updates the value to "trowelled"
     */
    it('Modifying Surface finish', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        expect(combo).toBeInTheDocument();
        expect((combo as HTMLSelectElement).value).toBe('');
        await user.click(screen.getByRole('button', {name: 'Submit'}));
        expect(screen.getByText(/Please select a surface finish/i));

        await user.selectOptions(combo, "Trowelled");
        expect(combo).toHaveValue("trowelled");
    })
});

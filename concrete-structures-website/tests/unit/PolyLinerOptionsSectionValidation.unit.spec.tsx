import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import PolyLinerOptionsSection from '@/components/calculator-form/sections/PolyLinerOptionsSection';

type FormValues = {
  polyLinerOptions: {
    polyLiner: boolean;
    polyLinerSpec: string;
  }
}

function WithFormProvider({ children }: { children: React.ReactNode }) {
  const methods = useForm<FormValues>({
    defaultValues: {
      polyLinerOptions: {
        polyLiner: false,
        polyLinerSpec: "",
      },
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
 * Test suite for the Poly Liner Options Section component.
 * Tests the functionality of poly liner options including the checkbox toggle
 * and spec selection dropdown.
 */
describe('PolyLinerOptionsSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><PolyLinerOptionsSection /></WithFormProvider>)
    });

    /**
     * Test: Component renders correctly
     * Verifies that the "Poly Liner Options" heading is present in the document.
     */
    it('render by component', () => {
        expect(screen.getByText(/Poly Liner Options/i)).toBeInTheDocument();
    });

    /**
     * Test: Checking poly liner checkbox reveals spec field
     * Verifies that:
     * - The checkbox starts in an unchecked state
     * - The poly liner spec field is not visible initially
     * - Clicking the checkbox toggles it to checked
     * - The poly liner spec field appears after checking the checkbox
     */
    it('Checking Polyliner makes things appear', async () => {
        const user = userEvent.setup();
        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).not.toBeChecked();
        //Check if not there
        expect(screen.queryByTestId('poly-spec')).not.toBeInTheDocument();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();

        //Check if there
        const text = await screen.findByText(/Poly Liner Spec/i);
        expect(text).toBeInTheDocument();
    })

    /**
     * Test: Information tooltip visibility on hover
     * Verifies that:
     * - After enabling poly liner, the tooltip text exists
     * - The tooltip is initially invisible (opacity-0)
     * - Hovering over the info icon makes the tooltip visible
     * - Unhovering returns the tooltip to invisible state
     */
    it('Hoving over information button makes info appear', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const tip = screen.getByText(/A poly liner is a/i);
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
     * Test: Poly liner spec dropdown selection
     * Verifies that:
     * - After enabling poly liner, the spec dropdown appears
     * - The initial value is empty
     * - Selecting "10mm" updates the value to "10"
     */
    it('Selecting different poly liner spec', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const combo = screen.getByRole('combobox');
        expect((combo as HTMLSelectElement).value).toBe('');
        await user.click(screen.getByRole('button', {name: 'Submit'}));
        expect(screen.getByText(/Please select a specification/i));

        await user.selectOptions(combo, "10mm");
        expect(combo).toHaveValue("10")
    })
})
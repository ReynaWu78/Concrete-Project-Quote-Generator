import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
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
          {children}
        </ProjectFormProvider>
      </RenamedProvider>
    );
}

describe('CosmeticOptionSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><CosmeticOptionSection /></WithFormProvider>)
    });

    it('render my component', () => {
        expect(screen.getByText(/Cosmetic Options/i)).toBeInTheDocument();
    });

    it('Checking Coloured Concrete validity', async () => {
        const user = userEvent.setup();

        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).not.toBeChecked();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();
    });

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

    it('Modifying Surface finish', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        expect(combo).toBeInTheDocument();
        expect((combo as HTMLSelectElement).value).toBe('');

        await user.selectOptions(combo, "Trowelled");
        expect(combo).toHaveValue("trowelled");
    })
});

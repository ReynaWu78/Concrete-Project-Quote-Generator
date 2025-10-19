import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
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
        {children}
      </ProjectFormProvider>
    </RenamedProvider>
  );
}

describe('PolyLinerOptionsSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><PolyLinerOptionsSection /></WithFormProvider>)
    });

    it('render by component', () => {
        expect(screen.getByText(/Poly Liner Options/i)).toBeInTheDocument();
    });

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

    it('Selecting different poly liner spec', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const combo = screen.getByRole('combobox');
        expect((combo as HTMLSelectElement).value).toBe('');

        await user.selectOptions(combo, "10mm");
        expect(combo).toHaveValue("10")
    })
})
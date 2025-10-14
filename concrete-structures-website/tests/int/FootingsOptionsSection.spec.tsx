import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import FootingsOptionsSection from '@/components/calculator-form/sections/FootingsOptionsSection';

type FormValues = {
  footingsOptions: {
    concreteSpec: string;
    footingsDepth: number;
    footingsRequired: boolean;
    footingsSteel: boolean;
    footingsWidth: number;
    pumpRequired: boolean;
  }
}

function WithFormProvider({ children }: { children: React.ReactNode }) {
    const methods = useForm<FormValues>({
      defaultValues: {
        footingsOptions: {
            concreteSpec: "N25",
            footingsDepth: 0,
            footingsRequired: false,
            footingsSteel: false,
            footingsWidth: 0,
            pumpRequired: false
        }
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

describe('FootingsOptionsSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><FootingsOptionsSection /></WithFormProvider>);
    });

    it('It renders', () => {
        expect(screen.getByText('Footings Options')).toBeInTheDocument();
    });

    it('Checking the footings information appears', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const tip = screen.getByText(/A footing is used/i);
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

    it('Check clicking footings required makes the information appear', async () => {
        const user = userEvent.setup();
        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).not.toBeChecked();
        //Check if not there
        expect(screen.queryByTestId('footing-pump')).not.toBeInTheDocument();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();

        //Check if there
        const text = await screen.findByText(/Footings - Pump Required/i);
        expect(text).toBeInTheDocument();
    });

    it('Checking pump requirements', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const checkbox = screen.getByRole('checkbox', {name: "Footings - Pump Required A concrete pump delivers concrete via a hose to the exact location. Often required in large-scale projects and difficult to access areas."})
        expect(checkbox).toBeInTheDocument();

        expect(checkbox).not.toBeChecked();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();
    });

    it('Footing pump info appears', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const tip = screen.getByText(/A concrete pump/i);
        expect(tip).toBeInTheDocument();

        //tip will be invisible but is still there
        expect(tip).toHaveClass('opacity-0');
        expect(tip).not.toHaveClass('opacity-100');

        //hover over the icon
        const icon = screen.getByTestId('tip-icon2');
        await user.hover(icon);

        //Should now be visible
        expect(tip).toHaveClass('group-hover:opacity-100');

        //back to 0
        await user.unhover(icon);
        expect(tip).toHaveClass('opacity-0');
    });

    it('Checking Footings width', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const width = screen.getByRole('spinbutton', {name: "Footings Width (mm)"});

        //Check if it has the value previously given
        expect(width).toHaveValue(0);

        await user.clear(width);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(width, '10');
        expect(width).toHaveValue(10);

        await user.type(width, '-1');
        //expect(screen.getByText(/Thickness must be a positive number./i));
    });

    it('Checking Footing depth', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const length = screen.getByRole('spinbutton', {name: "Footings Depth (mm)"});

        //Check if it has the value previously given
        expect(length).toHaveValue(0);

        await user.clear(length);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(length, '10');
        expect(length).toHaveValue(10);

        await user.type(length, '-1');
        //expect(screen.getByText(/Thickness must be a positive number./i));
    });

    it('Checking footing steel', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const checkbox = screen.getByRole('checkbox', {name: "Footings Steel (Trench Mesh) Trench mesh is used to reinforce the concrete footings."})
        expect(checkbox).toBeInTheDocument();

        expect(checkbox).not.toBeChecked();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();
    });

    it('Footing steel info appears', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const tip = screen.getByText(/Trench mesh is used/i);
        expect(tip).toBeInTheDocument();

        //tip will be invisible but is still there
        expect(tip).toHaveClass('opacity-0');
        expect(tip).not.toHaveClass('opacity-100');

        //hover over the icon
        const icon = screen.getByTestId('tip-icon3');
        await user.hover(icon);

        //Should now be visible
        expect(tip).toHaveClass('group-hover:opacity-100');

        //back to 0
        await user.unhover(icon);
        expect(tip).toHaveClass('opacity-0');
    });

    it('Checking Footings Concrete spec', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const combo = screen.getByRole('combobox');
        expect(combo).toHaveValue("N25");

        await user.selectOptions(combo, "N32");
        expect(combo).toHaveValue("N32");
    })
})
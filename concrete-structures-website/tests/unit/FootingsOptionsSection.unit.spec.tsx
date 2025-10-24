import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import FootingsOptionsSection from '@/components/calculator-form/sections/FootingsOptionsSection';

type FormValues = {
  footingsOptions: {
    concreteSpec: '' | 'N25' | 'N32';
    footingsDepth: number | null;
    footingsRequired: boolean;
    footingsSteel: boolean;
    footingsWidth: number | null;
    pumpRequired: boolean;
  }
}
function renderWithForm(
  ui: React.ReactElement,
  defaultValues?:Partial<FormValues>
) {
  const Wrapper: React.FC = () => {
    const methods = useForm<FormValues>({
      mode: 'onSubmit',
      defaultValues: {
        footingsOptions: {
          concreteSpec: 'N25', //''
          footingsDepth: undefined, //undefined
          footingsRequired: false,
          footingsSteel: false,
          footingsWidth: undefined, //undefined
          pumpRequired: false,
          ...(defaultValues?.footingsOptions ?? {}),
        },
      },
    });

    return (
      <RenamedProvider {...methods}>
        <ProjectFormProvider <FormValues> formMethods={methods}>
        <form onSubmit={methods.handleSubmit(vi.fn())}>
          {ui}
          <button type="submit">Submit</button>
        </form>
        </ProjectFormProvider>
      </RenamedProvider>
    );
  };

  return render(<Wrapper/>);
  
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

/**
 * Test suite for the Footings Options Section component.
 * Tests the functionality of footings-related options including footings requirement,
 * pump needs, width/depth dimensions, steel reinforcement, and concrete specifications.
 */
describe('FootingsOptionsSection', () => {
    beforeEach(() => {
         renderWithForm(<FootingsOptionsSection />);
        //render(<WithFormProvider><FootingsOptionsSection /></WithFormProvider>);
    });

    /**
     * Test: Component renders correctly
     * Verifies that the "Footings Options" heading is present in the document.
     */
    it('It renders', () => {
        expect(screen.getByText('Footings Options')).toBeInTheDocument();
    });

    /**
     * Test: Footings information tooltip visibility
     * Verifies that:
     * - After enabling footings, the tooltip about footings appears
     * - The tooltip is initially invisible (opacity-0)
     * - Hovering over the info icon makes the tooltip visible
     * - Unhovering returns the tooltip to invisible state
     */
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

    /**
     * Test: Footings required checkbox reveals additional fields
     * Verifies that:
     * - The checkbox starts unchecked
     * - Additional footing fields are not visible initially
     * - Clicking the checkbox toggles it to checked
     * - The "Footings - Pump Required" field appears after checking
     */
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

    /**
     * Test: Footings pump required checkbox functionality
     * Verifies that:
     * - After enabling footings, the pump checkbox appears
     * - The pump checkbox starts unchecked
     * - Clicking the pump checkbox toggles it to checked
     */
    it('Checking pump requirements', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const checkbox = screen.getByRole('checkbox', {name: "Footings - Pump Required A concrete pump delivers concrete via a hose to the exact location. Often required in large-scale projects and difficult to access areas."})
        expect(checkbox).toBeInTheDocument();

        expect(checkbox).not.toBeChecked();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();
    });

    /**
     * Test: Footing pump information tooltip visibility
     * Verifies that:
     * - After enabling footings, the pump tooltip exists
     * - The tooltip is initially invisible (opacity-0)
     * - Hovering over the second info icon makes the tooltip visible
     * - Unhovering returns the tooltip to invisible state
     */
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

    /**
     * Test: Footings width input field functionality
     * Verifies that:
     * - After enabling footings, the width input appears
     * - A blank input shows an error
     * - Typing negative values shows an error
     * - Typing '10' updates the value to 10
     */
    it('Checking Footings width', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const width = screen.getByRole('spinbutton', {name: "Footings Width (mm)"});

        const button = screen.getByRole('button', {name: "Submit"});
        await user.click(button);
        const error = screen.getByTestId("widthError");
        expect(error).toBeInTheDocument();
        expect(screen.getByText(/Width is required if footings are selected./i)).toBeInTheDocument();

        await user.type(width, '-1');
        await user.click(button);
        expect(screen.getByTestId("widthError")).toBeInTheDocument();
        expect(screen.queryByText(/Width is required if footings are selected./i)).not.toBeInTheDocument();
        expect(screen.getByText(/Width must be greater than 0./i)).toBeInTheDocument();

        await user.clear(width);
        await user.type(width, '10');
        expect(width).toHaveValue(10);
        expect(screen.queryByText(/Width is required if footings are selected./i)).not.toBeInTheDocument();
        expect(screen.queryByText(/Width must be greater than 0./i)).not.toBeInTheDocument();
    });

    /**
     * Test: Footings depth input field functionality
     * Verifies that:
     * - After enabling footings, the depth input appears
     * - Entering a clear input throws an error
     * - Entering a negative value throws an error
     * - The initial value is 0
     * - The input can be cleared (validation tests are commented out)
     * - Typing '10' updates the value to 10
     * - Negative values can be entered (validation currently not working)
     *
     * Note: Validation assertions are commented out and need to be fixed
     */
    it('Checking Footing depth', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const length = screen.getByRole('spinbutton', {name: "Footings Depth (mm)"});

        const button = screen.getByRole('button', {name: "Submit"});
        await user.click(button);
        expect(screen.getByText(/Depth is required if footings are selected./i)).toBeInTheDocument();

        await user.type(length, '-1');
        await user.click(button);
        expect(screen.queryByText(/Depth is required if footings are selected./i)).not.toBeInTheDocument();
        expect(screen.getByText(/Depth must be greater than 0./i)).toBeInTheDocument();

        await user.clear(length);
        await user.type(length, '10');
        await user.click(button);
        expect(length).toHaveValue(10);
        expect(screen.queryByText(/this field cannot be empty./i)).not.toBeInTheDocument();
        expect(screen.queryByText(/Thickness must be a positive number./i)).not.toBeInTheDocument();
    });

    /**
     * Test: Footings steel checkbox functionality
     * Verifies that:
     * - After enabling footings, the steel (trench mesh) checkbox appears
     * - The checkbox starts unchecked
     * - Clicking the checkbox toggles it to checked
     */
    it('Checking footing steel', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const checkbox = screen.getByRole('checkbox', {name: "Footings Steel (Trench Mesh) Trench mesh is used to reinforce the concrete footings."})
        expect(checkbox).toBeInTheDocument();

        expect(checkbox).not.toBeChecked();

        await user.click(checkbox);
        expect(checkbox).toBeChecked();
    });

    /**
     * Test: Footing steel information tooltip visibility
     * Verifies that:
     * - After enabling footings, the steel tooltip exists
     * - The tooltip is initially invisible (opacity-0)
     * - Hovering over the third info icon makes the tooltip visible
     * - Unhovering returns the tooltip to invisible state
     */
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

    /**
     * Test: Footings concrete spec dropdown selection
     * Verifies that:
     * - After enabling footings, the concrete spec dropdown appears
     * - The initial value is "N25"
     * - Selecting "N32" updates the value correctly
     */
    it('Checking Footings Concrete spec', async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole('checkbox'));

        const combo = screen.getByRole('combobox');
        expect(combo).toHaveValue("N25");

        await user.selectOptions(combo, "N32");
        expect(combo).toHaveValue("N32");
    })
})
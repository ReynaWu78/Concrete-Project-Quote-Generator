import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import CostsSection from '@/components/calculator-form/sections/CostsSection';

type FormValues = {
  costs: {
    barChairs: number;
    footingsConcrete: number;
    footingsConcretePump: number;
    footingsSteel: number;
    formwork: number;
    polyLiner: number;
    slabConcrete: number;
    slabConcreteColoured: number;
    slabConcreteFinish: number;
    slabConcretePump: number;
    slabSteel: number;
  }
  minimums: {
    barChairs: number;
    footingsConcrete: number;
    footingsConcretePump: number;
    footingsSteel: number;
    formwork: number;
    polyLiner: number;
    slabConcrete: number;
    slabConcreteColoured: number;
    slabConcreteFinish: number;
    slabConcretePump: number;
    slabSteel: number;
  }
}

function WithFormProvider({ children }: { children: React.ReactNode }) {
    const methods = useForm<FormValues>({
      defaultValues: {
        costs: {
            barChairs: -1,
            footingsConcrete: -1,
            footingsConcretePump: 500,
            footingsSteel: -1,
            formwork: 1,
            polyLiner: 1,
            slabConcrete: 400,
            slabConcreteColoured: -1,
            slabConcreteFinish: -1,
            slabConcretePump: 1000,
            slabSteel: -1
        },
        minimums: {
            barChairs: -1,
            footingsConcrete: -1,
            footingsConcretePump: 500,
            footingsSteel: -1,
            formwork: 50,
            polyLiner: 1,
            slabConcrete: 57,
            slabConcreteColoured: -1,
            slabConcreteFinish: -1,
            slabConcretePump: 1000,
            slabSteel: -1
        }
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
 * Test suite for the Costs Section component.
 * Tests the functionality of cost input fields including unit costs and minimum charges
 * for formwork, slab concrete, concrete pumps (both slab and footings).
 * Each cost item has both a unit cost and a minimum charge field.
 */
describe('CostSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><CostsSection /></WithFormProvider>);
    });

    /**
     * Test: Component renders correctly
     * Verifies that the "Costs" heading is present in the document.
     */
    it('It renders', () => {
        expect(screen.getByText('Costs')).toBeInTheDocument();
    });

    /**
     * Test: Formwork cost inputs functionality
     * Verifies that:
     * - Unit cost input has initial value of 1
     * - Unit cost can be cleared 
     * - Typing '10' updates the unit cost to 10
     * - Negative values can be entered 
     * - Minimum cost input has initial value of 50
     * - Minimum cost can be cleared 
     * - Typing '1' updates the minimum cost to 1
     * - Negative values can be entered in minimum 
     */
    it('Formwork tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.formwork"});
        const button = screen.getByRole('button', {name: "Submit"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(1);

        await user.clear(unit);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(unit);
        await user.type(unit, '10');
        expect(unit).toHaveValue(10);

        await user.clear(unit);
        await user.type(unit, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.clear(unit);
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.formwork"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(50);

        await user.clear(mini);
        await user.click(button);
        expect(screen.getByText(/This field cannot be empty./i)).toBeInTheDocument();

        await user.clear(mini);
        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.clear(mini);
        await user.type(mini, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));
    });

    /**
     * Test: Slab concrete cost inputs functionality
     * Verifies that:
     * - Unit cost input has initial value of 400
     * - Unit cost can be cleared 
     * - Typing '1' updates the unit cost to 1
     * - Negative values can be entered 
     * - Minimum cost input has initial value of 57
     * - Minimum cost can be cleared 
     * - Typing '1' updates the minimum cost to 1
     * - Negative values can be entered in minimum
     */
    it('Slab concrete tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.slabConcrete"});
        const button = screen.getByRole('button', {name: "Submit"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(400);

        await user.clear(unit);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(unit);
        await user.type(unit, '1');
        expect(unit).toHaveValue(1);

        await user.clear(unit);
        await user.type(unit, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.clear(unit);
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.slabConcrete"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(57);

        await user.clear(mini);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(mini);
        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.clear(mini);
        await user.type(mini, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));

    });

    /**
     * Test: Slab concrete pump cost inputs functionality
     * Verifies that:
     * - Unit cost input has initial value of 1000
     * - Unit cost can be cleared 
     * - Typing '1' updates the unit cost to 1
     * - Negative values can be entered 
     * - Minimum cost input has initial value of 1000
     * - Minimum cost can be cleared 
     * - Typing '1' updates the minimum cost to 1
     * - Negative values can be entered in minimum 
     */
    it('Slab concrete pump tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.slabConcretePump"});
        const button = screen.getByRole('button', {name: "Submit"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(1000);

        await user.clear(unit);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(unit);
        await user.type(unit, '1');
        expect(unit).toHaveValue(1);

        await user.clear(unit);
        await user.type(unit, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.clear(unit);
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.slabConcretePump"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(1000);

        await user.clear(mini);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(mini);
        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.clear(mini);
        await user.type(mini, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));
    });

    /**
     * Test: Footings concrete pump cost inputs functionality
     * Verifies that:
     * - Unit cost input has initial value of 500
     * - Unit cost can be cleared 
     * - Typing '1' updates the unit cost to 1
     * - Negative values can be entered 
     * - Minimum cost input has initial value of 500
     * - Minimum cost can be cleared 
     * - Typing '1' updates the minimum cost to 1
     * - Negative values can be entered in minimum 
     */
    it('Footings concrete pump tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.footingsConcretePump"});
        const button = screen.getByRole('button', {name: "Submit"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(500);

        await user.clear(unit);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(unit);
        await user.type(unit, '1');
        expect(unit).toHaveValue(1);

        await user.clear(unit);
        await user.type(unit, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.clear(unit);
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.footingsConcretePump"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(500);

        await user.clear(mini);
        await user.click(button);
        expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.clear(mini);
        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.clear(mini);
        await user.type(mini, '-1');
        await user.click(button);
        expect(screen.getByText(/Cost must be a positive number./i));
    });
})
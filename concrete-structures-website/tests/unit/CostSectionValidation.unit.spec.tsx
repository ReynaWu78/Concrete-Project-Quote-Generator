import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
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
            polyLiner: -1,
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
            polyLiner: -1,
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
          {children}
        </ProjectFormProvider>
      </RenamedProvider>
    );
}

describe('CostSection', () => {
    beforeEach(() => {
        render(<WithFormProvider><CostsSection /></WithFormProvider>);
    });

    it('It renders', () => {
        expect(screen.getByText('Costs')).toBeInTheDocument();
    });

    it('Form work tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.formwork"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(1);

        await user.clear(unit);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(unit, '10');
        expect(unit).toHaveValue(10);

        await user.type(unit, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.formwork"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(50);

        await user.clear(mini);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.type(mini, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));
    });

    it('Slab concrete tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.slabConcrete"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(400);

        await user.clear(unit);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(unit, '1');
        expect(unit).toHaveValue(1);

        await user.type(unit, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.slabConcrete"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(57);

        await user.clear(mini);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.type(mini, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));

    });

    it('Slab concrete pump tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.slabConcretePump"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(1000);

        await user.clear(unit);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(unit, '1');
        expect(unit).toHaveValue(1);

        await user.type(unit, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.slabConcretePump"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(1000);

        await user.clear(mini);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.type(mini, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));
    });

    it('Footings concrete pump tests', async () => {
        const user = userEvent.setup();
        const unit = screen.getByRole('spinbutton', {name: "costs.footingsConcretePump"});
        //Check if it has the value previously given
        expect(unit).toHaveValue(500);

        await user.clear(unit);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(unit, '1');
        expect(unit).toHaveValue(1);

        await user.type(unit, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));

        //Clear away error text
        await user.type(unit, '1');

        const mini = screen.getByRole('spinbutton', {name: "minimums.footingsConcretePump"});
        //Check if it has the value previously given
        expect(mini).toHaveValue(500);

        await user.clear(mini);
        //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

        await user.type(mini, '1');
        expect(mini).toHaveValue(1);

        await user.type(mini, '-1');
        //expect(screen.getByText(/Cost must be a positive number./i));
    });
})
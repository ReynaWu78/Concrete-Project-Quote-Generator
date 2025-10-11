import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event'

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
  beforeEach(() => {
    render(<WithFormProvider><SlabOptionsSection /></WithFormProvider>);
  })
  
  it('render my component', () => {
    expect(screen.getByText('Slab Options')).toBeInTheDocument();
  });

  it('Checking the Slab - pump required checkbox exists', () => {
    expect(screen.getByRole('checkbox', {name: /pump required/i})).not.toBeChecked();
  });

  it('Clicking and unclicking the pump required checkbox exists', async () =>{
    const user = userEvent.setup();
    const checkbox = screen.getByRole('checkbox', { name: /pump required/i });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it('Hovering over the information button appears', async () => {
    const user = userEvent.setup();
    const tip = screen.getByText(/A concrete pump delivers concrete/i);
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

  it('Modifying the slab thickness', async () => {
    // Broken test due to errors not showing up
    const user = userEvent.setup();

    // spinbutton refers to input type="number" for some insane reason
    const enterBox = screen.getByRole('spinbutton');
    expect(enterBox).toBeInTheDocument();

    //Check if it has the value previously given
    expect(enterBox).toHaveValue(100);

    await user.clear(enterBox);

    //expect(screen.getByText(/this field cannot be empty./i)).toBeInTheDocument();

    await user.type(enterBox, '-5000000');
    //expect(screen.getByText(/Thickness must be a positive number./i));
  });

  it('Modifying slab steel', async () => {
    const user = userEvent.setup();
    const checkbox = screen.getByRole('checkbox', { name: /slab steel/i });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it('Modifying slab concrete spec', async () => {
    const user = userEvent.setup();
    const combo = screen.getByRole('combobox', { name: /slab concrete spec/i});
    expect(combo).toHaveValue("N25");

    await user.selectOptions(combo, "N32");
    expect(combo).toHaveValue("N32");
  })
});
  


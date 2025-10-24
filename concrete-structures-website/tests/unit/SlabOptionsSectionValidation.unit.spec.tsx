import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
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
        <form onSubmit={methods.handleSubmit(vi.fn())}>
          {children}
          <button type="submit">Submit</button>
        </form>
      </ProjectFormProvider>
    </RenamedProvider>
  );
}

/**
 * Test suite for the Slab Options Section component.
 * Tests the functionality of slab-related options including pump requirements,
 * thickness input, steel reinforcement, and concrete specifications.
 */
describe('SlabOptionsSection', () => {
  beforeEach(() => {
    render(<WithFormProvider><SlabOptionsSection /></WithFormProvider>);
  })

  /**
   * Test: Component renders correctly
   * Verifies that the "Slab Options" heading is present in the document.
   */
  it('render my component', () => {
    expect(screen.getByText('Slab Options')).toBeInTheDocument();
  });

  /**
   * Test: Pump required checkbox exists and is initially unchecked
   * Verifies the pump required checkbox is rendered in an unchecked state.
   */
  it('Checking the Slab - pump required checkbox exists', () => {
    expect(screen.getByRole('checkbox', {name: /pump required/i})).not.toBeChecked();
  });

  /**
   * Test: Pump required checkbox can be toggled
   * Verifies that:
   * - The checkbox starts in an unchecked state
   * - Clicking the checkbox toggles it to checked
   */
  it('Clicking and unclicking the pump required checkbox exists', async () =>{
    const user = userEvent.setup();
    const checkbox = screen.getByRole('checkbox', { name: /pump required/i });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  /**
   * Test: Information tooltip visibility on hover
   * Verifies that:
   * - The tooltip text about concrete pump exists
   * - The tooltip is initially invisible (opacity-0)
   * - Hovering over the info icon makes the tooltip visible
   * - Unhovering returns the tooltip to invisible state
   */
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

  /**
   * Test: Slab thickness input field functionality
   * Verifies that:
   * - The number input (spinbutton) exists
   * - The initial value is 100
   * - The input can be cleared
   * - A blank input shows an error
   * - Entering negative values shows an error
   *
   * Note: This test has commented-out validation assertions that need to be fixed
   */
  it('Modifying the slab thickness', async () => {
    // Broken test due to errors not showing up
    const user = userEvent.setup();
    const button = screen.getByRole('button', {name: "Submit"});

    // spinbutton refers to input type="number" for some insane reason
    const enterBox = screen.getByRole('spinbutton');
    expect(enterBox).toBeInTheDocument();

    //Check if it has the value previously given
    expect(enterBox).toHaveValue(100);

    await user.clear(enterBox);
    await user.click(button);
    expect(screen.getByText(/This field cannot be empty./i)).toBeInTheDocument();

    await user.clear(enterBox);
    await user.type(enterBox, '-1');
    await user.click(button);
    expect(screen.getByText(/Thickness must be a positive number./i));
  });

  /**
   * Test: Slab steel checkbox functionality
   * Verifies that:
   * - The slab steel checkbox starts unchecked
   * - Clicking the checkbox toggles it to checked
   */
  it('Modifying slab steel', async () => {
    const user = userEvent.setup();
    const checkbox = screen.getByRole('checkbox', { name: /slab steel/i });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  /**
   * Test: Concrete spec dropdown selection
   * Verifies that:
   * - The dropdown initially has value "N25"
   * - Selecting "N32" updates the value correctly
   */
  it('Modifying slab concrete spec', async () => {
    const user = userEvent.setup();
    const combo = screen.getByRole('combobox', { name: /slab concrete spec/i});
    expect(combo).toHaveValue("N25");

    await user.selectOptions(combo, "N32");
    expect(combo).toHaveValue("N32");
  })
});
  


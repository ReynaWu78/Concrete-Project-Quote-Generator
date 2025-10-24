import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider, useFieldArray } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import ProjectGeometrySection from '@/components/calculator-form/sections/ProjectGeometrySection';

type FormValues = {
  shapes: {
    shape: string | null;            
    dimensions: {
      dimensionValue: number | undefined;    
    }[];
  }[];
}

/**
 * Test harness component that wraps ProjectGeometrySection with necessary form context.
 * Uses useFieldArray to handle dynamic shape arrays.
 */
function Harness({
    defaultValues,
}: {
    defaultValues?: FormValues;
}) {
    const methods = useForm<FormValues>({
        defaultValues: defaultValues ?? {
            shapes: [
                {
                    shape: null,
                    dimensions: [{ dimensionValue: undefined }],
                },
            ],
        },
        mode: 'onBlur',
    });

    const { control, watch } = methods;
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'shapes'
    });

    const shapeTypeWatch = watch('shapes')?.map((s) => (s?.shape ?? '')) ?? [];

    return (
    <RenamedProvider {...methods}>
        <ProjectFormProvider<FormValues> formMethods={methods}>
            <form onSubmit={methods.handleSubmit(vi.fn())}>
                <ProjectGeometrySection
                    fields={fields}
                    append={append}
                    remove={remove}
                    shapeTypeWatch={shapeTypeWatch}
                />
                <button type="submit">Submit</button>
            </form>
        </ProjectFormProvider>
    </RenamedProvider>
    );
}

/**
 * Test suite for the Project Geometry Section component.
 * Tests the functionality of shape selection, dimension inputs, dynamic shape management,
 * and visual diagram rendering for various geometric shapes (Square, Rectangle, Circle,
 * Parallelogram, Trapezium, Hexagon, Octagon).
 */
describe('ProjectGeometrySection', () => {
    beforeEach(() => {
        render(<Harness />);
    })

    /**
     * Test: Square shape selection and diagram rendering
     * Verifies that:
     * - The "Shape Type" dropdown is present
     * - Selecting "Square" displays the square diagram
     * - The SVG rect element has correct positioning (x="50")
     */
    it('Square appears with the icon', async () => {
        expect(screen.getByText(/Shape Type/i)).toBeInTheDocument();

        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');
        await user.selectOptions(combo, 'Square');

        const diagram = await screen.findByTestId('square-diagram');
        expect(diagram).toBeInTheDocument();

        const rect = (await diagram).querySelector('rect');
        expect(rect).toHaveAttribute('x', "50");
    });

    /**
     * Test: Shape type dropdown selection
     * Verifies that:
     * - The dropdown initially has an empty value
     * - Selecting "Square" updates the value correctly
     */
    it('Modifying Shape types', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');
        expect((combo as HTMLSelectElement).value).toBe('');

        await user.selectOptions(combo, "Square");
        expect(combo).toHaveValue("Square");
    });

    /**
     * Test: Square dimension input functionality
     * Verifies that:
     * - The dimension input (spinbutton) exists
     * - The initial value is empty
     * - Empty values trigger error messages
     * - Typing '1' updates the value correctly
     * - Negative values entered trigger error messages
     */
    it('Modifying square dimensions', async () => {
        const user = userEvent.setup();
        const spin = screen.getByRole('spinbutton');
        const button = screen.getByRole('button', {name: "Submit"});

        expect(spin).toBeInTheDocument();
        expect((spin as HTMLSelectElement).value).toBe('');
        await user.click(button);
        expect(screen.getByText(/This field cannot be empty./i)).toBeInTheDocument();

        await user.type(spin, '1');
        expect(spin).toHaveValue(1);

        await user.clear(spin);
        await user.type(spin, '-1');
        await user.click(button);
        expect(screen.getByText(/Dimension must be a positive number./i)).toBeInTheDocument();
    })

    /**
     * Test: Adding multiple shapes dynamically
     * Verifies that:
     * - The "Add another shape" button exists
     * - Clicking the button creates a second shape section
     * - The new section is labeled "Shape 2"
     */
    it('Clicking on Add another shape adds another section', async () => {
        const user = userEvent.setup();
        const button = screen.getByRole('button', { name: /add another shape/i});

        expect(button).toBeInTheDocument();

        await user.click(button);

        expect(screen.getByText(/Shape 2/i)).toBeInTheDocument();
    });

    /**
     * Test: Newly added shape section functionality
     * Verifies that:
     * - After clicking "Add another shape", the second section appears
     * - The second dropdown has an empty initial value
     * - Selecting "Square" in the second dropdown works correctly
     * - The second dimension input has an empty initial value
     * - Empty values trigger error messages
     * - Typing '1' in the second input updates the value
     * - Negative values entered trigger error messages
     */
    it('The new added shape section is valid', async () => {
        const user = userEvent.setup();
        await user.type(screen.getByRole('spinbutton'), '1');
        const submit = screen.getByRole('button', {name: "Submit"});
        const button = screen.getByRole('button', { name: /add another shape/i});

        await user.click(button);

        const combo = screen.getAllByRole('combobox');
        expect((combo[1] as HTMLSelectElement).value).toBe('');

        await user.selectOptions(combo[1], "Square");
        expect(combo[1]).toHaveValue("Square");

        const spin = screen.getAllByRole('spinbutton');
        expect((spin[1] as HTMLSelectElement).value).toBe('');
        await user.click(submit);
        expect(screen.getByText(/This field cannot be empty./i)).toBeInTheDocument();

        await user.type(spin[1], '1');
        expect(spin[1]).toHaveValue(1);

        await user.clear(spin[1]);
        await user.type(spin[1], '-1');
        await user.click(submit);
        expect(screen.getByText(/Dimension must be a positive number./i)).toBeInTheDocument();
    })

    /**
     * Test: Removing dynamically added shapes
     * Verifies that:
     * - The "Add another shape" button exists initially
     * - After adding a second shape, the button disappears
     * - "Remove shape" buttons appear for the shapes
     * - Clicking the first "Remove shape" button removes that shape
     * - The "Add another shape" button reappears after removal
     */
    it('Clicking on remove shape gets rid of the extra option', async () => {
        const user = userEvent.setup();
        let button = screen.getByRole('button', { name: /add another shape/i});

        expect(button).toBeInTheDocument();

        await user.click(button);

        expect(button).not.toBeInTheDocument();
        const remove = screen.getAllByRole('button', { name: /remove shape/i })
        expect(remove[0]).toBeInTheDocument();

        await user.click(remove[0]);
        
        expect(remove[0]).not.toBeInTheDocument();
        button = screen.getByRole('button', { name: /add another shape/i});
        expect(button).toBeInTheDocument();

    });


    /**
     * Test: Rectangle shape selection and diagram rendering
     * Verifies that:
     * - Selecting "Rectangle" updates the dropdown value
     * - The rectangle diagram is displayed
     * - The SVG rect element has correct positioning (x="50")
     * - The first dimension input has placeholder "Length side 1"
     */
    it('Validating Rectangle dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Rectangle");
        expect(combo).toHaveValue("Rectangle");

        const diagram = await screen.findByTestId('rect-diagram');
        expect(diagram).toBeInTheDocument();

        const rect = (await diagram).querySelector('rect');
        expect(rect).toHaveAttribute('x', "50");

        const spin = screen.getAllByRole('spinbutton');
        expect(spin[0]).toHaveAttribute('placeholder', 'Length side 1');
    })

    /**
     * Test: Circle shape selection and diagram rendering
     * Verifies that:
     * - Selecting "Circle" updates the dropdown value
     * - The circle diagram is displayed
     * - The SVG circle element has correct center position (cx="100")
     * - The dimension input has placeholder "Radius of circle"
     */
    it('Validating Circle dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Circle");
        expect(combo).toHaveValue("Circle");

        const diagram = await screen.findByTestId('circle-diagram');
        expect(diagram).toBeInTheDocument();

        const circle = (await diagram).querySelector('circle');
        expect(circle).toHaveAttribute('cx', "100");

        const spins = screen.getByRole('spinbutton');
        expect(spins).toHaveAttribute('placeholder', 'Radius of circle');
    })

    /**
     * Test: Parallelogram shape selection and diagram rendering
     * Verifies that:
     * - Selecting "Parallelogram" updates the dropdown value
     * - The parallelogram diagram is displayed
     * - The SVG line element has correct positioning (x1="100")
     * - The first dimension input has placeholder "Length horizontal side"
     */
    it('Validating Parallelogram dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Parallelogram");
        expect(combo).toHaveValue("Parallelogram");

        const diagram = await screen.findByTestId('para-diagram');
        expect(diagram).toBeInTheDocument();

        const para = (await diagram).querySelector('line');
        expect(para).toHaveAttribute('x1', "100");

        const spins = screen.getAllByRole('spinbutton');
        expect(spins[0]).toHaveAttribute('placeholder', 'Length horizontal side');
    })

    /**
     * Test: Trapezium shape selection and diagram rendering
     * Verifies that:
     * - Selecting "Trapezium" updates the dropdown value
     * - The trapezium diagram is displayed
     * - The SVG line element has correct positioning (y1="150")
     * - The first dimension input has placeholder "Length long horizontal"
     */
    it('Validating Trapezium dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Trapezium");
        expect(combo).toHaveValue("Trapezium");

        const diagram = await screen.findByTestId('trap-diagram');
        expect(diagram).toBeInTheDocument();

        const trap = (await diagram).querySelector('line');
        expect(trap).toHaveAttribute('y1', "150");

        const spins = screen.getAllByRole('spinbutton');
        expect(spins[0]).toHaveAttribute('placeholder', 'Length long horizontal');
    })

    /**
     * Test: Hexagon shape selection and diagram rendering
     * Verifies that:
     * - Selecting "Hexagon" updates the dropdown value
     * - The hexagon diagram is displayed
     * - The SVG line element has correct positioning (y1="204")
     * - The dimension input has placeholder "Length of any side"
     */
    it('Validating Hexagon dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Hexagon");
        expect(combo).toHaveValue("Hexagon");

        const diagram = await screen.findByTestId('hex-diagram');
        expect(diagram).toBeInTheDocument();

        const hex = (await diagram).querySelector('line');
        expect(hex).toHaveAttribute('y1', "204");

        const spins = screen.getByRole('spinbutton');
        expect(spins).toHaveAttribute('placeholder', 'Length of any side');
    })

    /**
     * Test: Octagon shape selection and diagram rendering
     * Verifies that:
     * - Selecting "Octagon" updates the dropdown value
     * - The octagon diagram is displayed
     * - The SVG line element has correct positioning (y1="15")
     * - The dimension input has placeholder "Length of any side"
     */
    it('Validating Octagon dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Octagon");
        expect(combo).toHaveValue("Octagon");

        const diagram = await screen.findByTestId('oct-diagram');
        expect(diagram).toBeInTheDocument();

        const oct = (await diagram).querySelector('line');
        expect(oct).toHaveAttribute('y1', "15");

        const spins = screen.getByRole('spinbutton');
        expect(spins).toHaveAttribute('placeholder', 'Length of any side');
    })

})
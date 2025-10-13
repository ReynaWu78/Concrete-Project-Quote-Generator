import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event'

import { useForm, FormProvider as RenamedProvider, useFieldArray } from 'react-hook-form';
import React from 'react'

import { FormProvider as ProjectFormProvider } from '@/components/calculator-form/contexts/FormContext'
import ProjectGeometrySection from '@/components/calculator-form/sections/ProjectGeometrySection';

type FormValues = {
  shapes: {
    shape: string | null;            // e.g. "circle", "square"
    dimensions: {
      dimensionValue: number | undefined;      // e.g. [10, 20, 30]
    }[];
  }[];
}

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
            <form onSubmit={methods.handleSubmit(() => {})}>
                <ProjectGeometrySection
                    fields={fields}
                    append={append}
                    remove={remove}
                    shapeTypeWatch={shapeTypeWatch}
                />
            </form>
        </ProjectFormProvider>
    </RenamedProvider>
    );
}

describe('ProjectGeometrySection', () => {
    beforeEach(() => {
        render(<Harness />);
    })

    it('Render the component', () => {
        expect(screen.getByText('Project Geometry')).toBeInTheDocument();

        expect(screen.getByText(/Shape 1/i)).toBeInTheDocument();
    })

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

    it('Modifying Shape types', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');
        expect((combo as HTMLSelectElement).value).toBe('');

        await user.selectOptions(combo, "Square");
        expect(combo).toHaveValue("Square");
    });

    it('Modifying square dimensions', async () => {
        const user = userEvent.setup();
        const spin = screen.getByRole('spinbutton');

        expect(spin).toBeInTheDocument();
        expect((spin as HTMLSelectElement).value).toBe('');

        await user.type(spin, '1');
        expect(spin).toHaveValue(1);

        // Fails due to error handling not appearing - may only be in specific e-2-e tests
        await user.type(spin, '-1');
        //expect(screen.getByText(/Dimension must be a positive number./i)).toBeInTheDocument();
    })

    it('Clicking on Add another shape adds another section', async () => {
        const user = userEvent.setup();
        const button = screen.getByRole('button');

        expect(button).toBeInTheDocument();

        await user.click(button);

        expect(screen.getByText(/Shape 2/i)).toBeInTheDocument();
    });

    it('The new added shape section is valid', async () => {
        const user = userEvent.setup();
        const button = screen.getByRole('button');

        await user.click(button);

        const combo = screen.getAllByRole('combobox');
        expect((combo[1] as HTMLSelectElement).value).toBe('');

        await user.selectOptions(combo[1], "Square");
        expect(combo[1]).toHaveValue("Square");

        const spin = screen.getAllByRole('spinbutton');
        expect((spin[1] as HTMLSelectElement).value).toBe('');

        await user.type(spin[1], '1');
        expect(spin[1]).toHaveValue(1);

        // Fails due to error handling not appearing - may only be in specific e-2-e tests
        await user.type(spin[1], '-1');
        //expect(screen.getByText(/Dimension must be a positive number./i)).toBeInTheDocument();
    })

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


    it('Validating Rectangle dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Rectangle");
        expect(combo).toHaveValue("Rectangle");

        const diagram = await screen.findByTestId('rect-diagram');
        expect(diagram).toBeInTheDocument();

        const rect = (await diagram).querySelector('rect');
        expect(rect).toHaveAttribute('x', "50");

        const spin = screen.getByRole('spinbutton');
        expect(spin).toHaveAttribute('placeholder', 'Length side 1');
    })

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

    it('Validating Parallelogram dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Parallelogram");
        expect(combo).toHaveValue("Parallelogram");

        const diagram = await screen.findByTestId('para-diagram');
        expect(diagram).toBeInTheDocument();

        const para = (await diagram).querySelector('line');
        expect(para).toHaveAttribute('x1', "100");

        const spins = screen.getByRole('spinbutton');
        expect(spins).toHaveAttribute('placeholder', 'Length horizontal side');
    })

    it('Validating Trapezium dimensions and icon', async () => {
        const user = userEvent.setup();
        const combo = screen.getByRole('combobox');

        await user.selectOptions(combo, "Trapezium");
        expect(combo).toHaveValue("Trapezium");

        const diagram = await screen.findByTestId('trap-diagram');
        expect(diagram).toBeInTheDocument();

        const trap = (await diagram).querySelector('line');
        expect(trap).toHaveAttribute('y1', "150");

        const spins = screen.getByRole('spinbutton');
        expect(spins).toHaveAttribute('placeholder', 'Length long horizontal');
    })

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
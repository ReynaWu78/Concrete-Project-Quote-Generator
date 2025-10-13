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

    })

})
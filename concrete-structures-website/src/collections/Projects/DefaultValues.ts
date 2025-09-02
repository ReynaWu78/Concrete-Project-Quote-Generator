import type { CollectionConfig } from 'payload'
import type { Field } from 'payload'

const dimensionShape: Field[] = [
  {
    name: 'dimensionValue',
    label: 'Dimension Value',
    type: 'number',
    required: true,
    min: 0,
  },
];

export const projectShape: Field[] = [
  {
    label: 'Project Shape',
    name: 'shape',
    type: 'select',
    options: [
      'Square',
      'Rectangle',
      'Parallelogram',
      'Trapezium',
      'Hexagon',
      'Octagon',
      'Circle',
    ],
    required: true,
  },
  {
    name: 'dimensions',
    label: 'Dimensions',
    type: 'array',
    fields: dimensionShape,
    minRows: 1,
    maxRows: 5,
    required: true,
  },
];

export const concreteSpec: Field[] = [
    { 
        name: 'footingsConcreteSpec', 
        type: 'select',
        options: [
            'N25',
            'M32'
        ] 
    },
]

export const DefaultValues: CollectionConfig = {
  slug: 'defaultValues',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'projectType',
      type: 'select',
      options: [
        'Path',
        'Patio',
        'Driveway - passenger vehicles',
        'Driveway - commercial vehicles',
        'Garage slab - passenger vehicles',
        'Garage slab - commercial vehicles',
        'Other',
      ],
      required: true,
    },
    {
      name: 'shapes',
      type: 'array',
      fields: projectShape,
      minRows: 1,
      maxRows: 2
    },
    {
      name: 'cosmeticOptions',
      label: 'Cosmetic Options',
      type: 'group',
      fields: [
        {
          name: 'colouredConcrete',
          label: 'Coloured Concrete',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'surfaceFinish',
          label: 'Surface Finish',
          type: 'group',
          fields: [
            { name: 'trowelled', type: 'checkbox', defaultValue: false },
            { name: 'brushed', type: 'checkbox', defaultValue: false },
            { name: 'stamped', label: 'Stamped / patterned', type: 'checkbox', defaultValue: false },
            { name: 'exposedAggregate', type: 'checkbox', defaultValue: false },
          ],
        },
      ],
    },
    {
        name: 'polyLinerOptions',
        type: 'group',
        fields: [
            { name: 'polyLiner', type: 'checkbox', defaultValue: false },
            { name: 'polyLinerSpec', type: 'number' },
        ],
    },
    {
        name: 'slabOptions',
        type: 'group',
        fields: [
            { name: 'slabPump', type: 'checkbox', defaultValue: false},
            { name: 'slabThickness', type: 'number' },
            { name: 'slabSteel', type: 'checkbox', defaultValue: false },
            ...concreteSpec,
        ],
    },
    {
        name: 'footingsOptions',
        type: 'group',
        fields: [
            { name: 'footingsRequired', type: 'checkbox', defaultValue: false },
            { name: 'pumpRequired', type: 'checkbox' },
            { name: 'footingsWidth', type: 'number' },
            { name: 'footingsDepth', type: 'number' },
            { name: 'footingsSteel', type: 'checkbox' },
            ...concreteSpec,
        ],
    },
    {
        name: 'costs',
        type: 'group',
        fields: [
            { name: 'formwork', type: 'number' },
            { name: 'polyLiner', type: 'number' },
            { name: 'slabSteel', type: 'number' }, // square mesh
            { name: 'footingsSteel', type: 'number' }, // trench mesh
            { name: 'barChairs', type: 'number' },
            { name: 'slabConcrete', type: 'number' },
            { name: 'slabConcretePump', type: 'number' },
            { name: 'footingsConcrete', type: 'number' },
            { name: 'footingsConcretePump', type: 'number' },
            { name: 'slabConcreteColouredNo', type: 'number' },
            { name: 'slabConcreteFinishTrowelled', type: 'number' },
        ],
    }
  ],
}

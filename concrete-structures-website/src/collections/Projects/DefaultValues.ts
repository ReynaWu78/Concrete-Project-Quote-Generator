import type { CollectionConfig } from 'payload'

export const DefaultValues = {
  slug: 'defaultValues',
  access: {
    read: () => true, 
  },
  fields: [
    {
      name: 'polyLiner',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}

"use client";

import DropdownMenu from '@/components/components/DropdownMenu';
import PageTemplate, { generateMetadata } from './[slug]/page'
import { controller } from '@/utilities/helpers/controller';
import TotalsParagraph from '@/components/components/TotalParagraph';
import TextBoxUserInput from '@/components/components/TextBoxUserInput';
import Paragraph from '@/components/components/Updater_paragraph';
import CollapsibleBox from '@/components/components/CollapsibleBox';
import { useState } from 'react';

export default function App() {
    const [paraText, setParaText] = useState("");
    const [list, setList] = useState<[number[], number[], number[], number, number, number]>([[0], [0], [0], 0, 0, 0]);
    const [projectTypeLabel, setProjectTypeLabel] = useState("Type");

  return (
    <div style={{ padding: 100 }}>

      <p>Project type</p>
      <DropdownMenu
        buttonLabel={projectTypeLabel}
        items={[
          { label: "Path", onSelect: () => {
              controller.select_project_type(1);
              setProjectTypeLabel("Path");
          }},
          { label: "Patio", onSelect: () => {
              controller.select_project_type(2);
              setProjectTypeLabel("Patio");
          }},
          { label: "Driveway - passenger vehicles", onSelect: () => {
              controller.select_project_type(3);
              setProjectTypeLabel("Driveway - passenger vehicles");
          }},
          { label: "Driveway - commercial vehicles", onSelect: () => {
              controller.select_project_type(4);
              setProjectTypeLabel("Driveway - commercial vehicles");
          }},
          { label: "Garage slab - passenger vehicles", onSelect: () => {
              controller.select_project_type(5);
              setProjectTypeLabel("Garage slab - passenger vehicles");
          }},
          { label: "Garage slab - commercial vehicles", onSelect: () => {
              controller.select_project_type(6);
              setProjectTypeLabel("Garage slab - commercial vehicles");
          }},
      ]}
      />

      <br/>

      <p>Project shape 1</p>
      <DropdownMenu
        buttonLabel="Shape 1"
        items={[
          { label: "Rectangle", onSelect: () => controller.select_project_shape("RECTANGLE") },
          { label: "Square", onSelect: () => controller.select_project_shape("SQUARE") },
          { label: "Parallelogram", onSelect: () => controller.select_project_shape("PARALLELOGRAM") },
          { label: "Trapezium", onSelect: () => controller.select_project_shape("TRAPEZIUM") },
          { label: "Hexagon", onSelect: () => controller.select_project_shape("HEXAGON") },
          { label: "Octagon", onSelect: () => controller.select_project_shape("OCTAGON") },
          { label: "Circle", onSelect: () => controller.select_project_shape("CIRCLE") },
        ]}
      />

      <br/>

      <p>Dimensions of shape 1</p>
      <TextBoxUserInput
        explanation="Side lengths separated by commas in mm"
        onEnter={(val) => controller.select_project_shape_dimensions(val, 1) }
      />

      <br/>

      <p>Project shape 2</p>
      <DropdownMenu
        buttonLabel="Shape 2"
        items={[
          { label: "Rectangle", onSelect: () => controller.select_project_shape("RECTANGLE") },
          { label: "Square", onSelect: () => controller.select_project_shape("SQUARE") },
          { label: "Parallelogram", onSelect: () => controller.select_project_shape("PARALLELOGRAM") },
          { label: "Trapezium", onSelect: () => controller.select_project_shape("TRAPEZIUM") },
          { label: "Hexagon", onSelect: () => controller.select_project_shape("HEXAGON") },
          { label: "Octagon", onSelect: () => controller.select_project_shape("OCTAGON") },
          { label: "Circle", onSelect: () => controller.select_project_shape("CIRCLE") },
        ]}
      />

      <br/>

      <p>Dimensions of shape 2</p>
      <TextBoxUserInput
        explanation="Side lengths separated by commas in mm, press enter to confirm"
        onEnter={(val) => {
          controller.select_project_shape_dimensions(val, 2)
          setList(controller.get_project_totals());
        }}
      />

      <br/>

      <TotalsParagraph list={list} />

      <br/>

      <p>Cosmetic options</p>
      <DropdownMenu
        buttonLabel="Coloured concrete"
        items={[
          { label: "Yes", onSelect: () => controller.select_coloured_concrete(true) },
          { label: "No", onSelect: () => {controller.select_coloured_concrete(false) 
            controller.get_project_totals()
          }},
        ]}
      />

      <DropdownMenu
        buttonLabel="Surface finish"
        items={[
          { label: "Trowelled", onSelect: () => controller.select_concrete_finish("trowelled") },
          { label: "Brushed", onSelect: () => controller.select_concrete_finish("brushed") },
          { label: "Stamped", onSelect: () => controller.select_concrete_finish("stamped") },
          { label: "Exposed aggregate", onSelect: () => controller.select_concrete_finish("exposed aggregate") },
        ]}
      />

      <br/>

      <p>Inputs for Garage slab - commercial vehicles</p>
      <DropdownMenu
        buttonLabel="Use Poly Liner"
        items={[
          { label: "Yes", onSelect: () => controller.select_poly_liner(true) },
          { label: "No", onSelect: () => controller.select_poly_liner(false) },
        ]}
      />

      <TextBoxUserInput
        explanation="Poly liner spec (mm)"
        onEnter={(val) => controller.select_poly_liner_spec(Number(val))}
      />

      <DropdownMenu
        buttonLabel="Use Slab - pump"
        items={[
          { label: "Yes", onSelect: () => controller.select_slab_pump(true) },
          { label: "No", onSelect: () => controller.select_slab_pump(false) },
        ]}
      />

      <TextBoxUserInput
        explanation="Slab thickness"
        onEnter={(val) => controller.select_slab_thickness(Number(val))}
      />

      <DropdownMenu
        buttonLabel="Use Slab steel (square mesh)"
        items={[
          { label: "Yes", onSelect: () => controller.select_slab_steel(true) },
          { label: "No", onSelect: () => controller.select_slab_steel(false) },
        ]}
      />

      <TextBoxUserInput
        explanation="Slab concrete spec"
        onEnter={(val) => controller.select_slab_concrete_spec(val)}
      />

      <DropdownMenu
        buttonLabel="Use footings"
        items={[
          { label: "Yes", onSelect: () => controller.select_footings(true) },
          { label: "No", onSelect: () => controller.select_footings(false) },
        ]}
      />

      { controller.get_footings_required() && (
        <div>
          <DropdownMenu
            buttonLabel="Use Footing - pump"
            items={[
              { label: "Yes", onSelect: () => controller.select_footings_pump(true) },
              { label: "No", onSelect: () => controller.select_footings_pump(false) },
            ]}
          />

          <TextBoxUserInput
            explanation="Footings width"
            onEnter={(val) => controller.select_footings_width(Number(val))}
          />

          <TextBoxUserInput
            explanation="Footings depth"
            onEnter={(val) => controller.select_footings_depth(Number(val))}
          />

          <DropdownMenu
            buttonLabel="Use Footings steel (trench mesh)"
            items={[
              { label: "Yes", onSelect: () => controller.select_footings_steel(true) },
              { label: "No", onSelect: () => controller.select_footings_steel(false) },
            ]}
          />

          <TextBoxUserInput
            explanation="Footings concrete spec"
            onEnter={(val) => controller.select_footings_concrete_spec(val)}
          />
        </div>
      )}

      <br/>

      <p>Project costs (supply &/or fix)</p>
      <TextBoxUserInput
        explanation="Formwork unit cost $/lineal m"
        onEnter={(val) => controller.select_formwork_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Formwork minimum cost $/lineal m"
        onEnter={(val) => controller.select_formwork_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Poly liner unit cost $/m2"
        onEnter={(val) => controller.select_poly_liner_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Poly liner minimum cost $/m2"
        onEnter={(val) => controller.select_poly_liner_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab steel unit cost $/m2"
        onEnter={(val) => controller.select_slab_steel_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab steel minimum cost $/m2"
        onEnter={(val) => controller.select_slab_steel_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Footings steel unit cost $/lineal m"
        onEnter={(val) => controller.select_footings_steel_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Footings steel minimum cost $/lineal m"
        onEnter={(val) => controller.select_footings_steel_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Bar chairs unit cost $/m2"
        onEnter={(val) => controller.select_bar_chairs_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Bar chairs minimum cost $/m2"
        onEnter={(val) => controller.select_bar_chairs_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab concrete unit cost"
        onEnter={(val) => controller.select_slab_concrete_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab concrete minimum cost"
        onEnter={(val) => controller.select_slab_concrete_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab concrete pump unit cost"
        onEnter={(val) => controller.select_slab_concrete_pump_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab concrete pump minimum cost"
        onEnter={(val) => controller.select_slab_concrete_pump_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Footings concrete unit cost"
        onEnter={(val) => controller.select_footings_concrete_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Footings concrete minimum cost"
        onEnter={(val) => controller.select_footings_concrete_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Footings concrete pump unit cost"
        onEnter={(val) => controller.select_footings_concrete_pump_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Footings concrete pump minimum cost"
        onEnter={(val) => controller.select_footings_concrete_pump_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab coloured concrete unit cost"
        onEnter={(val) => controller.select_slab_coloured_concrete_unit_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab coloured concrete minimum cost"
        onEnter={(val) => controller.select_slab_coloured_concrete_minimum_cost(Number(val))}
      />

      <TextBoxUserInput
        explanation="Slab concrete finish unit cost"
        onEnter={(val) => {
          controller.select_slab_concrete_finish_unit_cost(Number(val))
          setParaText(controller.total_cost().toString());
        }}
      />

      <TextBoxUserInput
        explanation="Slab concrete finish cost"
        onEnter={(val) => controller.select_slab_concrete_finish_minimum_cost(Number(val))}
      />

      <Paragraph text={paraText}></Paragraph>

      <CollapsibleBox title="Testing" defaultOpen={false}>
        <p>Testing this new box which has been made</p>
      </CollapsibleBox>
    </div>
  );
}
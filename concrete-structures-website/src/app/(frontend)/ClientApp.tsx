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
    const [shape1Label, setShape1Label] = useState("Shape 1");
    const [shape2Label, setShape2Label] = useState("Shape 2");
    const [colouredConcreteLabel, setColouredConcreteLabel] = useState("Coloured concrete");
    const [surfaceFinishLabel, setSurfaceFinishLabel] = useState("Choose surface finish");
    const [polyLinerLabel, setPolyLinerLabel] = useState("Use Poly Liner");
    const [slabPumpLabel, setSlabPumpLabel] = useState("Use Slab - pump");
    const [slabSteelLabel, setSlabSteelLabel] = useState("Use Slab steel (square mesh)");
    const [footingsLabel, setFootingsLabel] = useState("Use footings");
    const [showFootings, setShowFootings] = useState(controller.get_footings_required()); 
    const [footingPumpLabel, setFootingPumpLabel] = useState("Use Footing - pump");
    const [footingSteelLabel, setFootingSteelLabel] = useState("Use Footings steel (trench mesh)");

  return (
    <div style={{ padding: 100 }}>

      <p className="font-bold">Project type</p>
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

      <p><b>Project shape 1</b></p>
      <DropdownMenu
        buttonLabel={shape1Label}
        items={[
          { label: "Rectangle", onSelect: () => {
              controller.select_project_shape("RECTANGLE");
              setShape1Label("Rectangle");
          }},
          { label: "Square", onSelect: () => {
              controller.select_project_shape("SQUARE");
              setShape1Label("Square");
          }},
          { label: "Parallelogram", onSelect: () => {
              controller.select_project_shape("PARALLELOGRAM");
              setShape1Label("Parallelogram");
          }},
          { label: "Trapezium", onSelect: () => {
              controller.select_project_shape("TRAPEZIUM");
              setShape1Label("Trapezium");
          }},
          { label: "Hexagon", onSelect: () => {
              controller.select_project_shape("HEXAGON");
              setShape1Label("Hexagon");
          }},
          { label: "Octagon", onSelect: () => {
              controller.select_project_shape("OCTAGON");
              setShape1Label("Octagon");
          }},
          { label: "Circle", onSelect: () => {
              controller.select_project_shape("CIRCLE");
              setShape1Label("Circle");
          }},
      ]}
      />

      <br/>

      <TextBoxUserInput
        explanation="Dimensions of shape 1"
        placeholder="Please enter side lengths separated by commas in mm."
        onEnter={(val) => controller.select_project_shape_dimensions(val, 1) }
      />

      <br/>

      <p className="font-bold">Project shape 2</p>
      <DropdownMenu
         buttonLabel={shape2Label}
                items={[
                    { label: "Rectangle", onSelect: () => {
                        controller.select_project_shape("RECTANGLE");
                        setShape2Label("Rectangle");
                    }},
                    { label: "Square", onSelect: () => {
                        controller.select_project_shape("SQUARE");
                        setShape2Label("Square");
                    }},
                    { label: "Parallelogram", onSelect: () => {
                        controller.select_project_shape("PARALLELOGRAM");
                        setShape2Label("Parallelogram");
                    }},
                    { label: "Trapezium", onSelect: () => {
                        controller.select_project_shape("TRAPEZIUM");
                        setShape2Label("Trapezium");
                    }},
                    { label: "Hexagon", onSelect: () => {
                        controller.select_project_shape("HEXAGON");
                        setShape2Label("Hexagon");
                    }},
                    { label: "Octagon", onSelect: () => {
                        controller.select_project_shape("OCTAGON");
                        setShape2Label("Octagon");
                    }},
                    { label: "Circle", onSelect: () => {
                        controller.select_project_shape("CIRCLE");
                        setShape2Label("Circle");
                    }},
                ]}
      />

      <br/>

      <TextBoxUserInput
        explanation="Dimensions of shape 2"
         placeholder="Please enter side lengths separated by commas in mm."
        onEnter={(val) => {
          controller.select_project_shape_dimensions(val, 2)
          setList(controller.get_project_totals());
        }}
      />

      <br/>

      <TotalsParagraph list={list} />

      <br/>

      <p className="font-bold">Cosmetic options</p>
      <DropdownMenu
        buttonLabel={colouredConcreteLabel}
                items={[
                    { label: "I would like coloured concrete", onSelect: () => {
                        controller.select_coloured_concrete(true);
                        setColouredConcreteLabel("I would like coloured concrete");
                        setList(controller.get_project_totals());
                        setParaText(controller.total_cost().toString());
                    }},
                    { label: "I do not want coloured concrete", onSelect: () => {
                        controller.select_coloured_concrete(false);
                        controller.get_project_totals();
                        setColouredConcreteLabel("I do not want coloured concrete");
                        setList(controller.get_project_totals());
                        setParaText(controller.total_cost().toString());
                    }},
                ]}
      />

       <p className="font-bold">Surface Finish</p>
  
      <DropdownMenu
         buttonLabel={surfaceFinishLabel}
                items={[
                    { label: "Trowelled", onSelect: () => {
                        controller.select_concrete_finish("trowelled");
                        setSurfaceFinishLabel("Trowelled");
                    }},
                    { label: "Brushed", onSelect: () => {
                        controller.select_concrete_finish("brushed");
                        setSurfaceFinishLabel("Brushed");
                    }},
                    { label: "Stamped", onSelect: () => {
                        controller.select_concrete_finish("stamped");
                        setSurfaceFinishLabel("Stamped");
                    }},
                    { label: "Exposed aggregate", onSelect: () => {
                        controller.select_concrete_finish("exposed aggregate");
                        setSurfaceFinishLabel("Exposed aggregate");
                    }},
                ]}
      />

      <br/>
      <br/>

      <p className="font-bold">Inputs for Garage slab - commercial vehicles</p>
    
 
      <DropdownMenu
       buttonLabel={polyLinerLabel}
                items={[
                    { label: "Yes, I would like poly liner", onSelect: () => {
                        controller.select_poly_liner(true);
                        setPolyLinerLabel("Yes, I would like poly liner");
                    }},
                    { label: "No, I do not want poly liner", onSelect: () => {
                        controller.select_poly_liner(false);
                        setPolyLinerLabel("No, I do not want poly liner");
                    }},
                ]}
      />

      <br/>

      <TextBoxUserInput
        explanation="Poly liner spec (mm)"
        onEnter={(val) => controller.select_poly_liner_spec(Number(val))}
      />
      { showFootings && (
        <DropdownMenu
          buttonLabel={slabPumpLabel}
                  items={[
                      { label: "Yes, I would like to use a slab pump", onSelect: () => {
                          controller.select_slab_pump(true);
                          setSlabPumpLabel("Yes, I would like to use a slab pump");
                      }},
                      { label: "No, I do not want to use a slab pump", onSelect: () => {
                          controller.select_slab_pump(false);
                          setSlabPumpLabel("No, I do not want to use a slab pump");
                      }},
                  ]}
        />
      )}

      <TextBoxUserInput
        explanation="Slab thickness"
        onEnter={(val) => controller.select_slab_thickness(Number(val))}
      />

      <DropdownMenu
        buttonLabel={slabSteelLabel}
                items={[
                    { label: "Yes, I would like to use Slab steel (square mesh)", onSelect: () => {
                        controller.select_slab_steel(true);
                        setSlabSteelLabel("Yes, I would like to use Slab steel (square mesh)");
                    }},
                    { label: "No, I do not want to use Slab steel (square mesh)", onSelect: () => {
                        controller.select_slab_steel(false);
                        setSlabSteelLabel("No, I do not want to use Slab steel (square mesh)");
                    }},
                ]}
      />

      <TextBoxUserInput
        explanation="Slab concrete spec"
        onEnter={(val) => controller.select_slab_concrete_spec(val)}
      />

      <DropdownMenu
        buttonLabel={footingsLabel}
          items={[
              { label: "Yes, I would like to use footings", onSelect: () => {
                  controller.select_footings(true);
                  setFootingsLabel("Yes, I would like to use footings");
                  setShowFootings(true);
              }},
              { label: "No, I do not need to use footings", onSelect: () => {
                  controller.select_footings(false);
                  setFootingsLabel("No, I do not need to use footings");
                  setShowFootings(false);
              }},
          ]}
      />

      { showFootings && (
        <div>
          <DropdownMenu
            buttonLabel={footingPumpLabel}
              items={[
                  { label: "Yes, I would like to use a footing pump", onSelect: () => {
                      controller.select_footings_pump(true);
                      setFootingPumpLabel("Yes, I would like to use a footing pump");
                  }},
                  { label: "No, I do not want to use a footing pump", onSelect: () => {
                      controller.select_footings_pump(false);
                      setFootingPumpLabel("No. I do not want to use a footing pump");
                  }},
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
            buttonLabel={footingSteelLabel}
              items={[
                  { label: "Yes, I would like to use footings steel (trench mesh)", onSelect: () => {
                      controller.select_footings_steel(true);
                      setFootingSteelLabel("Yes, I would like to use footings steel (trench mesh)");
                  }},
                  { label: "No, I do not want to use footings steel (trench mesh)", onSelect: () => {
                      controller.select_footings_steel(false);
                      setFootingSteelLabel("No, I do not want to use footings steel (trench mesh)");
                  }},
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
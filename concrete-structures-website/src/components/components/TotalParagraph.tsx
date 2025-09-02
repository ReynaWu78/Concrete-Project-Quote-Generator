import React from "react";

type ParagraphProps = {
  list: [number[], number[], number[], number, number, number];
};

const TotalsParagraph: React.FC<ParagraphProps> = ({ list }) => {
  // copy arrays so we don’t mutate props
  const p = [...list[0], list[3]];
  const a = [...list[1], list[4]];
  const v = [...list[2], list[5]];

  const lists = [p, a, v];

  const rowCount = lists[0].length;
  const colCount = lists.length;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th>Totals</th>
          <th>Shape 1</th>
          <th>Shape 2</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rowCount }).map((_, rowIdx) => (
          <tr key={rowIdx}>
            {Array.from({ length: colCount }).map((_, colIdx) => (
              <td
                key={colIdx}
                style={{ padding: "6px", border: "1px solid #ccc" }}
              >
                {lists[colIdx][rowIdx]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default TotalsParagraph;

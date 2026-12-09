/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart,
  BarGraph,
  DonutChart,
  GaugeChart,
  LineChart,
  SpiderChart,
  ThemeProvider,
} from "@open-ui-kit/core";

const items = [
  { name: "Healthy", value: 40, color: "#097" },
  { name: "Warning", value: 60, color: "#e80" },
];

function Charts() {
  const [showTooltip, setShowTooltip] = useState(true);
  const [selected, select] = useState("");
  const [value, setValue] = useState(50);
  return (
    <ThemeProvider>
      <output>{selected}</output>
      <button onClick={() => setValue(value === 50 ? 100 : 0)}>
        Change gauge
      </button>
      <section id="gauge">
        <GaugeChart variant="teal" data={[{ name: "Load", value }]} />
      </section>
      <section id="bar">
        <BarChart
          data={items}
          showTooltip
          handleClick={(item) => select(item.name)}
        />
      </section>
      <section id="donut">
        <DonutChart
          data={items}
          handleClick={(item) => select(item.name)}
          customTooltip={({ active, payload }) =>
            active && payload?.length ? (
              <span>Slice {payload[0].name}</span>
            ) : null
          }
        />
      </section>
      <button onClick={() => setShowTooltip(false)}>
        Hide stacked tooltip
      </button>
      <section id="stacked">
        <BarGraph
          showTooltip={showTooltip}
          data={[
            { value: "East", barData: { up: 4 } },
            { value: "West", barData: { up: 8 } },
          ]}
          bars={[{ key: "up", color: "#097" }]}
          handleClick={(state, event) => {
            const entry = state.activePayload?.[0];
            select(
              [
                event.type,
                state.activeTooltipIndex,
                state.activeLabel,
                entry?.payload.value,
                entry?.value,
                entry?.dataKey,
                entry?.radius,
                entry?.hide,
              ].join("/"),
            );
          }}
        />
      </section>
      <section id="line">
        <LineChart
          data={[
            { date: "2026-01-01", CPU: 12 },
            { date: "2026-01-02", CPU: 32 },
          ]}
          categories={[{ name: "CPU", color: "#097" }]}
          subject="Usage"
          valueFormatter={(value) => value + "%"}
        />
      </section>
      <section id="radar">
        <SpiderChart
          data={[
            { subject: "Compute", variableA: 7 },
            { subject: "Network", variableA: 4 },
            { subject: "Storage", variableA: 9 },
          ]}
          radars={[
            { name: "Usage", dataKey: "variableA", gradient: "cyanBlue" },
          ]}
          onTooltipClick={select}
        />
      </section>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Charts />);

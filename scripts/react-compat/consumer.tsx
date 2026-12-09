/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { createRef, type ComponentProps, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion,
  Button,
  ThemeProvider,
  Widget,
  BarGraph,
  LineChart,
} from "@open-ui-kit/core";

import type { LineProps, TooltipProps, XAxisProps } from "recharts-v2-types";
import type { CategoricalChartFunc } from "recharts-v2-types/types/chart/generateCategoricalChart";

// Applications can keep explicitly typed callbacks and axis / series props
// when upgrading the kit, even before migrating their own Recharts imports.
declare const click: CategoricalChartFunc;
declare const tooltip: (props: TooltipProps<number, string>) => ReactElement;
declare const axis: XAxisProps;
declare const series: Partial<Omit<LineProps, "ref">>;
<BarGraph data={[]} handleClick={click} customTooltip={tooltip} />;
<LineChart
  data={[]}
  xAxisProps={axis}
  lineProps={series}
  customTooltip={tooltip}
/>;

const buttonRef = createRef<HTMLButtonElement>();
const button: ReactElement = (
  <Button ref={buttonRef} onClick={(event) => event.currentTarget.focus()}>
    Confirm
  </Button>
);
const widget: ComponentProps<typeof Widget> = { bodyElement: button };

createRoot(document.createElement("div")).render(
  <ThemeProvider>
    <Accordion title="Actions">
      <Widget {...widget} />
    </Accordion>
  </ThemeProvider>,
);

// @ts-expect-error Button forwards its ref to a button element.
<Button ref={createRef<HTMLDivElement>()} />;

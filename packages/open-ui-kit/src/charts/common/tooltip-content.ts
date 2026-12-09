/*
 * Copyright 2025 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { createElement } from "react";
import type { TooltipContentProps, TooltipContentType } from "recharts";
import type { TooltipProps } from "recharts-v2-types";
import type { ChartProps } from "./types";

// Keep the numeric chart payload and optional fields exposed by our original
// tooltip API, including when a consumer supplies a function component.
export function chartTooltipContent(
  content: ChartProps["customTooltip"],
): TooltipContentType | undefined {
  if (typeof content !== "function") return content;
  return function ChartTooltip(props: TooltipContentProps) {
    // The kit uses numeric series with string names. Recharts types its
    // context for all chart kinds, including range and scatter charts.
    const legacyProps = {
      ...props,
      coordinate: props.coordinate ?? { x: 0, y: 0 },
      payload: [...props.payload],
      itemSorter: () => -1,
    } as TooltipProps<number, string>;
    return createElement(content, legacyProps);
  };
}

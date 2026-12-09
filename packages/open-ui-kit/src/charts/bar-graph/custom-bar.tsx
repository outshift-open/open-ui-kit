/*
 * Copyright 2025 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from "react";

const MIN_WIDTH_BAR_GRAPH = 4;
const BAR_GRAPH_GAP = 1;

interface CustomBarProps {
  fill?: string | undefined;
  x: number;
  y: number;
  height: number;
  width: number;
  barKey: string;
  barData: Record<string, number | string>;
}

export const CustomBar = ({
  fill,
  x,
  y,
  width,
  height,
  barKey,
  barData,
}: CustomBarProps): React.JSX.Element => {
  const barValue = Number(barData[barKey]);

  const extraGap = useMemo((): number => {
    if (!barValue || !width) {
      return 0;
    }

    let extraGap = 0;
    let index = 0;

    for (const barItem in barData) {
      if (index > 0 && !!barData[barItem]) {
        extraGap += BAR_GRAPH_GAP;
      }
      if (barItem === barKey) {
        break;
      }
      const barWidth = (width * Number(barData[barItem])) / barValue;

      if (barWidth < MIN_WIDTH_BAR_GRAPH && !!barData[barItem]) {
        extraGap += MIN_WIDTH_BAR_GRAPH;
      }
      if (barData[barItem]) {
        index++;
      }
    }

    return extraGap;
  }, [width, barValue, barData, barKey]);

  if (!barValue || !width) {
    return <></>;
  }

  return (
    <rect
      x={x + extraGap}
      y={y}
      rx={2}
      ry={2}
      width={width < MIN_WIDTH_BAR_GRAPH ? MIN_WIDTH_BAR_GRAPH + width : width}
      height={height}
      stroke="none"
      fill={fill}
    />
  );
};

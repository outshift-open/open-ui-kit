/*
 * Copyright 2025 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { chartTooltipContent } from "../common/tooltip-content";
import { useTheme } from "@mui/material";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
} from "recharts";
import { Stack, Typography } from "@mui/material";
import { donutLabel, styles } from "./styles";
import { ChartDataItem, ChartProps } from "../common/types";

const formatBigNum = (value: number) =>
  Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(value);

export interface DonutProps extends ChartProps {
  /** Called with the selected slice data when a donut segment is clicked. */
  handleClick?: (sliceData: ChartDataItem) => void;
}

const getTotalValues = (data: ChartDataItem[]) => {
  const total = data.map((v) => v.value).reduce((a, b) => a + b, 0);
  return total > 999999 ? formatBigNum(total) : total;
};

const DefaultTooltip = ({ active, payload }: TooltipContentProps) => {
  const theme = useTheme();

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <Stack sx={styles(theme).tooltip}>
      <Typography variant="caption" sx={styles(theme).tooltipTypography}>
        {payload[0].value} {payload[0].name}
      </Typography>
    </Stack>
  );
};

/**
 * A donut chart typically shows the proportions of categorical data where the size of each piece of the donut communicates the proportion of each category.
 */
export const DonutChart = ({
  data,
  showTooltip = true,
  customTooltip,
  handleClick,
}: DonutProps): React.JSX.Element => {
  const theme = useTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart width={132} height={132}>
        <Pie
          onClick={
            handleClick &&
            ((_sector, index) => handleClick((data as ChartDataItem[])[index]))
          }
          strokeWidth={0}
          data={data}
          innerRadius={57}
          outerRadius={66}
          paddingAngle={3}
          dataKey="value"
          startAngle={450}
          endAngle={90}
          minAngle={10}
        >
          {(data as ChartDataItem[]).map(({ color }, index) => (
            <Cell
              key={`cell-${index}`}
              fill={color}
              cursor={handleClick ? "pointer" : "default"}
            />
          ))}
        </Pie>
        <text
          style={donutLabel(theme)}
          textAnchor="middle"
          dominantBaseline="middle"
          x={"50%"}
          y={"50%"}
          fill={theme.palette.vars.baseTextDefault}
        >
          {getTotalValues(data as ChartDataItem[])}
        </text>
        {showTooltip && (
          <Tooltip
            allowEscapeViewBox={{ x: true, y: true }}
            content={chartTooltipContent(customTooltip) ?? DefaultTooltip}
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
};

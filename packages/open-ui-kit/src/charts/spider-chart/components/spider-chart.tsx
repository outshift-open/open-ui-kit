/*
 * Copyright 2025 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { chartTooltipContent } from "../../common/tooltip-content";

import {
  PolarAngleAxis,
  useChartWidth,
  useChartHeight,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useTheme, type Theme } from "@mui/material/styles";
import CustomConicalGradient from "./custom-conical-gradient";
import CustomGradientRadar from "./custom-gradient-radar";
import CustomLines from "./custom-lines";
import CustomPolarGrid from "./custom-polar-grid";
import CustomLabels from "./custom-radar-labels";
import CustomRadarTick from "./custom-radar-tick";
import CustomTooltip from "./custom-tooltip";
import {
  getSpiderChartGradient,
  SPIDER_GRADIENT_DOT_RADIUS,
  SPIDER_GRADIENT_STROKE_WIDTH,
  StyledRadarChart,
} from "../styles/spider-chart.styles";
import {
  ExtendedDataPoint,
  SpiderChartProps,
} from "../types/spider-chart.types";

const TICK_COUNT = 3;

const getMaxValueFromVariables = (numbers: number[]) =>
  numbers.length ? Math.max(...numbers) : 0;

const calculateDomain = (data: ExtendedDataPoint[]) => [
  0,
  getMaxValueFromVariables(
    data.filter((x) => x.variableA).map((x) => x.variableA ?? 0),
  ),
];

const getDefaultRadarBackground = (theme: Theme): string =>
  `conic-gradient(${theme.palette.vars.accentJDefault} 0deg, ${theme.palette.vars.accentGDefault} 180deg, ${theme.palette.vars.accentADefault} 360deg)`;

function RadarLayers({
  data,
  outerRadius,
  tickBand,
  scale,
  labelOffsets,
}: {
  data: ExtendedDataPoint[];
  outerRadius: number;
  tickBand: number;
  scale: number;
  labelOffsets: SpiderChartProps["labelOffsets"];
}) {
  const width = useChartWidth();
  const height = useChartHeight();
  if (!width || !height || !data.length) return null;
  const center = { cx: "50%", cy: "50%", width, height };
  const step = 360 / data.length;
  const angles = data.map((_, index) => index * step + (90 % step));
  return (
    <>
      <CustomLabels
        {...center}
        outerRadius={outerRadius}
        band={tickBand}
        labelOffsets={labelOffsets ?? []}
        data={data}
        tooltipTicks={data.map(({ subject }, index) => ({
          value: subject,
          coordinate: 90 - index * step,
        }))}
      />
      <CustomPolarGrid
        {...center}
        polarAngles={angles}
        polarRadius={[0.25, 0.5, 0.75, 1].map(
          (fraction) => outerRadius * fraction,
        )}
        scale={scale}
      />
      <CustomLines
        {...center}
        polarAngles={angles}
        innerRadius={0}
        outerRadius={outerRadius}
        scale={scale}
      />
    </>
  );
}

/**
 *  Spider charts, also known as radar charts or star plots, are used to display multivariate data in a two-dimensional chart.
 *  Each variable is represented by an axis radiating from a common center point, and the values of the variables are plotted as data points along the corresponding axis.
 *  The range of values in a spider chart depends on the specific variables being represented.
 */
export const SpiderChart = ({
  data,
  radars,
  tickBand = 5,
  scale = 1,
  outerRadius = 90,
  labelOffsets,
  showTooltip = true,
  onTooltipClick,
  tooltipContent,
  customTooltip,
}: SpiderChartProps) => {
  const theme = useTheme();

  const domain = calculateDomain(data);

  const sortData = (a: ExtendedDataPoint, b: ExtendedDataPoint) => {
    return a.subject.localeCompare(b.subject);
  };

  const sortedData = [...data].sort(sortData);
  const dataPadded = sortedData.map((dp) => {
    return Object.fromEntries(
      Object.entries(dp).map(([key, value]) => {
        if (key.length === 1) return [key, Number(value)];
        return [key, value];
      }),
    );
  });

  return (
    <StyledRadarChart>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          outerRadius={outerRadius}
          data={dataPadded}
          onClick={({ activeTooltipIndex }) => {
            const point =
              activeTooltipIndex == null
                ? undefined
                : sortedData[Number(activeTooltipIndex)];
            if (showTooltip && point) onTooltipClick?.(point.subject);
          }}
        >
          <PolarAngleAxis
            dataKey="subject"
            tick={false}
            axisLine={false}
            tickLine={false}
          />
          <RadarLayers
            data={sortedData}
            outerRadius={outerRadius}
            tickBand={tickBand}
            scale={scale}
            labelOffsets={labelOffsets}
          />

          {radars.map((radar, index) => {
            // The gradient treatment only supplies defaults: an explicit
            // `background`, `stroke` or `dot` on the radar still wins.
            const gradient = radar.gradient
              ? getSpiderChartGradient(theme, radar.gradient)
              : undefined;
            const stroke = radar.stroke ?? gradient?.stroke;
            const showDots = radar.dot ?? Boolean(gradient);

            return (
              <Radar
                key={`radar-${index}`}
                name={radar.name}
                animationEasing={"ease-in"}
                animationDuration={1750}
                dataKey={radar.dataKey}
                fill={radar.fill ?? theme.palette.vars.neutralBackgroundWeak}
                // Recharts clones the shape with the `Radar` props, so the
                // outline reaches the shape from here. `dotRadius`/`dotFill`
                // are not `Radar` props, so they survive the clone on the
                // element below.
                stroke={stroke}
                strokeWidth={stroke ? SPIDER_GRADIENT_STROKE_WIDTH : 0}
                scale={scale}
                color={
                  radar.background ??
                  gradient?.background ??
                  getDefaultRadarBackground(theme)
                }
                r={0}
                shape={
                  radar.shape ??
                  (stroke ? (
                    <CustomGradientRadar
                      dotRadius={showDots ? SPIDER_GRADIENT_DOT_RADIUS : 0}
                      dotFill={gradient?.dotFill}
                      dotStroke={gradient?.dotStroke}
                    />
                  ) : (
                    CustomConicalGradient
                  ))
                }
              />
            );
          })}
          {showTooltip && (
            <Tooltip
              wrapperStyle={{ outline: "none", zIndex: 1 }}
              content={
                chartTooltipContent(customTooltip) ?? (
                  <CustomTooltip tooltipContent={tooltipContent} />
                )
              }
              cursor={{ stroke: "transparent", fill: "transparent" }}
            />
          )}

          <PolarRadiusAxis
            tickCount={TICK_COUNT}
            tick={<CustomRadarTick />}
            ticks={[0, Math.round(domain[1] / 2), domain[1]]}
            angle={90}
            orientation="right"
            domain={domain}
            axisLine={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </StyledRadarChart>
  );
};

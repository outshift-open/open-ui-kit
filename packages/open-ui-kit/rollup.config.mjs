/*
 * Copyright 2025 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { fileURLToPath } from "url";
import { createRequire } from "module";
import typescript from "@rollup/plugin-typescript";
import postcss from "rollup-plugin-postcss";
import replace from "@rollup/plugin-replace";
import url from "@rollup/plugin-url";
import commonjs from "@rollup/plugin-commonjs";
import svgr from "@svgr/rollup";
import image from "@rollup/plugin-image";
import peerDepsExternal from "rollup-plugin-peer-deps-external";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import alias from "@rollup/plugin-alias";
import path from "path";
import terser from "@rollup/plugin-terser";

const require = createRequire(import.meta.url);
const pkg = require("./package.json");
const __dirname = path.dirname(fileURLToPath(import.meta.url));
import copy from "rollup-plugin-copy";
import * as dtsPlugin from "rollup-plugin-dts";
import del from "rollup-plugin-delete";

const makeExternalPredicate = () => {
  const externalArr = [
    ...Object.keys(pkg.peerDependencies || {}),
    ...Object.keys(pkg.dependencies || {}),
    "@mui/system",
  ];
  if (externalArr.length === 0) {
    return () => false;
  }
  const pattern = new RegExp(`^(${externalArr.join("|")})($|/)`);
  return (id) => pattern.test(id);
};

const externalLibs = makeExternalPredicate();
const input = "src/index.ts";

const commonPlugins = [
  del({
    targets: ["dist"],
    runOnce: true,
  }),
  peerDepsExternal(),
  alias({
    entries: [{ find: "@", replacement: path.resolve(__dirname, "src") }],
  }),
  nodeResolve({ preferBuiltins: false, browser: true }),
  url({
    include: ["**/*.woff", "**/*.woff2", "**/*.eot", "**/*.svg", "**/*.ttf"],
    limit: Infinity,
    fileName: "[dirname][name][extname]",
  }),
  copy({
    targets: [{ src: "src/fonts/**/*", dest: "dist/fonts" }],
  }),
  replace({
    values: {
      "use client": "",
    },
    preventAssignment: true,
  }),
  commonjs(),
  terser({
    format: { comments: false },
    compress: false,
    mangle: false,
  }),
  svgr(),
  image(),
];

/** @type {import('rollup').RollupOptions} */
export default [
  {
    external: externalLibs,
    input: input,
    output: [
      {
        file: "dist/index.cjs.js",
        format: "cjs",
        interop: "auto",
        sourcemap: true,
      },
      {
        file: "dist/index.esm.js",
        format: "esm",
        sourcemap: true,
      },
      {
        file: "dist/index.umd.js",
        format: "umd",
        name: "OpenUIKit",
        sourcemap: true,
        globals: {
          react: "React",
          recharts: "recharts",
          "react-dom": "ReactDOM",
          "react-router-dom": "ReactRouterDOM",
          "react/jsx-runtime": "jsxRuntime",
          "@mui/material": "Mui",
          "@mui/material/styles": "MuiMaterialStyles",
          "@mui/material/Drawer": "MuiDrawer",
          "@mui/material/Stack": "MuiStack",
          "@mui/icons-material/CheckBoxOutlineBlankRounded":
            "CheckBoxOutlineBlankRoundedIcon",
          "@mui/icons-material/CheckBoxRounded": "CheckBoxRoundedIcon",
          "@mui/icons-material/IndeterminateCheckBoxRounded":
            "IndeterminateCheckBoxRoundedIcon",
          "@mui/icons-material/ChevronRight": "ChevronRight",
          "@mui/icons-material/Search": "SearchIcon",
          "@mui/icons-material/Close": "CloseIcon",
          "@mui/icons-material": "iconsMaterial",
          "material-react-table": "materialReactTable",
          "@mui/material/Menu": "Menu",
          "@mui/material/IconButton": "IconButton",
          "@mui/material/Divider": "Divider",
          "@mui/material/Box": "Box",
          "@mui/material/FormControlLabel": "FormControlLabel",
          "@mui/material/MenuItem": "MenuItem",
          "@mui/material/Typography": "Typography$1",
          "@mui/lab": "MuiLab",
          "@emotion/react": "react",
          "@emotion/styled": "styled",
          "use-debounce": "useDebounce",
          "@mui/icons-material/FileUpload": "FileUploadIcon",
          "@mui/icons-material/AttachFile": "AttachFileIcon",
          "@mui/icons-material/ErrorOutline": "ErrorOutlineIcon",
          "@mui/icons-material/ContentCopy": "ContentCopyIcon",
          "@mui/icons-material/DoneRounded": "DoneRoundedIcon",
          "copy-to-clipboard": "copy",
          "@mui/system": "system",
          "framer-motion": "framerMotion",
          "@mui/icons-material/KeyboardArrowDown": "KeyboardArrowDownIcon",
          "@mui/icons-material/ExpandMore": "ExpandMoreIcon",
          "@mui/icons-material/ExpandLess": "ExpandLessIcon",
          "@mui/material/Chip": "Chip",
          "@mui/material/Tooltip": "Tooltip$1",
          "@mui/icons-material/InfoOutlined": "InfoOutlinedIcon",
          "@mui/icons-material/ClearRounded": "ClearRoundedIcon",
          "@mui/icons-material/AddRounded": "AddRoundedIcon",
          "@mui/material/CircularProgress": "CircularProgress$1",
          "react-virtuoso": "reactVirtuoso",
          "@mui/icons-material/CheckCircleOutlined": "CheckCircleOutlinedIcon",
          "@mui/icons-material/ErrorOutlineRounded": "ErrorOutlineRoundedIcon",
          "@mui/icons-material/InfoOutlineRounded": "InfoOutlineRoundedIcon",
          "@mui/icons-material/WarningAmberRounded": "WarningAmberRoundedIcon",
          zustand: "zustand",
          "react-syntax-highlighter": "SyntaxHighlighter",
          "@mui/icons-material/HighlightOff": "HighlightOffIcon",
          "@mui/icons-material/Done": "DoneIcon",
          "@mui/icons-material/Star": "StarIcon",
          "@mui/icons-material/CheckCircle": "CheckCircleIcon",
          "@mui/icons-material/Warning": "WarningIcon",
          "@mui/icons-material/Cancel": "CancelIcon",
          "@mui/icons-material/RemoveCircle": "RemoveCircleIcon",
          "@mui/icons-material/BlockFlipped": "BlockFlippedIcon",
          "@mui/icons-material/Schedule": "ScheduleIcon",
          "@mui/icons-material/Info": "InfoIcon",
          "@mui/icons-material/CheckCircleOutline": "CheckCircleOutlineIcon",
          "@mui/material/AccordionSummary": "MuiAccordionSummary",
          "@mui/icons-material/ArrowForwardIosSharp": "ArrowForwardIosSharp",
          "date-fns": "dateFns",
          "@mui/x-date-pickers/": "MuiXDate",
          "@mui/x-date-pickers/AdapterDayjs": "AdapterDayjs",
          "@mui/x-date-pickers/node/AdapterDayjs/index.js": "AdapterDayjs",
          "@mui/x-date-pickers/LocalizationProvider": "LocalizationProvider",
          "@mui/x-date-pickers/node/LocalizationProvider/index.js":
            "LocalizationProvider",
          "@mui/x-date-pickers/DateTimePicker": "DateTimePicker$1",
          "@mui/x-date-pickers/node/DateTimePicker/index.js":
            "DateTimePicker$1",
          "@mui/x-date-pickers/DatePicker": "DatePicker$1",
          "@mui/x-date-pickers/node/DatePicker/index.js": "DatePicker$1",
          "@mui/x-date-pickers/TimePicker": "TimePicker$1",
          "@mui/x-date-pickers/node/TimePicker/index.js": "TimePicker$1",
          "@mui/x-date-pickers/StaticDateTimePicker": "StaticDateTimePicker$1",
          "@mui/x-date-pickers/node/StaticDateTimePicker/index.js":
            "StaticDateTimePicker$1",
          "@mui/x-date-pickers/StaticDatePicker": "StaticDatePicker$1",
          "@mui/x-date-pickers/node/StaticDatePicker/index.js":
            "StaticDatePicker$1",
          sonner: "sonner",
        },
      },
    ],
    plugins: [
      ...commonPlugins,
      typescript({
        tsconfig: "./tsconfig.json",
        exclude: ["**/*.stories.tsx", "**/__tests__/**", "**/*.test.tsx"],
        compilerOptions: {
          rootDir: "src",
        },
      }),
      commonjs({
        include: /node_modules/,
        requireReturnsDefault: "auto",
      }),
      postcss({
        extensions: [".css"],
        minimize: true,
        extract: "typography.css",
      }),
    ],
  },
  {
    input: "./dist/types/index.d.ts",
    external: [/\.css$/],
    output: [{ file: "dist/index.d.ts", format: "esm" }],
    plugins: [
      alias({
        entries: [
          {
            find: /^@\//,
            replacement: `${path.resolve(__dirname, "dist/types")}${path.sep}`,
          },
        ],
      }),
      // Inline the historical chart prop types. Consumers only install Recharts 3.
      dtsPlugin.default({
        includeExternal: [
          "recharts",
          "victory-vendor",
          "@types/d3-scale",
          "@types/d3-shape",
          "@types/d3-path",
          "@types/d3-time",
        ],
      }),
      del({
        hook: "buildEnd",
        targets: ["dist/types"],
      }),
    ],
  },
];

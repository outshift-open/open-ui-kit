/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

const { TextDecoder, TextEncoder } = require("node:util");

// React Router reads TextEncoder as soon as it is imported in jsdom.
Object.assign(globalThis, { TextDecoder, TextEncoder });

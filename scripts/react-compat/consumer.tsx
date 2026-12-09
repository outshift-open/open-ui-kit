/*
 * Copyright 2026 Cisco Systems, Inc. and its affiliates
 *
 * SPDX-License-Identifier: Apache-2.0
 */

import { createRef, type ComponentProps, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { Accordion, Button, ThemeProvider, Widget } from "@open-ui-kit/core";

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

import type { Scenario } from "@lib/sandbox/types";
import Checkbox from "@components/sandbox/scenes/forms/Checkbox.astro";
import Combobox from "@components/sandbox/scenes/forms/Combobox.astro";
import DatePicker from "@components/sandbox/scenes/forms/DatePicker.astro";
import EditInPlace from "@components/sandbox/scenes/forms/EditInPlace.astro";
import ExpandingPicker from "@components/sandbox/scenes/forms/ExpandingPicker.astro";
import Field from "@components/sandbox/scenes/forms/Field.astro";
import Fieldset from "@components/sandbox/scenes/forms/Fieldset.astro";
import InputGroup from "@components/sandbox/scenes/forms/InputGroup.astro";
import Input from "@components/sandbox/scenes/forms/Input.astro";
import MoneyInput from "@components/sandbox/scenes/forms/MoneyInput.astro";
import NumberPad from "@components/sandbox/scenes/forms/NumberPad.astro";
import OneTimeCode from "@components/sandbox/scenes/forms/OneTimeCode.astro";
import PasswordField from "@components/sandbox/scenes/forms/PasswordField.astro";
import Radio from "@components/sandbox/scenes/forms/Radio.astro";
import RangeBlock from "@components/sandbox/scenes/forms/RangeBlock.astro";
import Rating from "@components/sandbox/scenes/forms/Rating.astro";
import Select from "@components/sandbox/scenes/forms/Select.astro";
import Switch from "@components/sandbox/scenes/forms/Switch.astro";

export default {
  "talos-arc-picker": {
    scene: {
      kind: "field",
      title: "deploy settings · api-gateway",
      submit: "Save settings",
      attrs: {
        name: "cpu_limit",
        label: "cpu limit",
        value: "65",
        step: "5",
        warn: "70",
        crit: "90",
        unit: "%",
        required: true,
      },
      label: "CPU limit",
      center: true,
      context: { label: "Service", id: "ap-service", name: "service", value: "api-gateway", readonly: true },
      help: "Above 70% the scheduler packs fewer pods per node.",
    },
    live: false,
    surface: ["value", "step", "warn", "crit", "invert", "unit", "sweep", "size", "required", "disabled"],
    labels: {
      value: "Level",
      min: "Lowest",
      max: "Highest",
      warn: "Warning at",
      crit: "Critical at",
      invert: "Low is bad",
      sweep: "Arc (degrees)",
      size: "Size (px)",
      state: "Data state",
      format: "Number format",
      "updated-at": "Updated at",
      "stale-after": "Stale after (s)",
    },
  },
  "talos-calendar": {
    scene: {
      kind: "field",
      title: "release calendar · Q1 freeze",
      submit: "Schedule freeze",
      attrs: {
        name: "freeze_start",
        label: "Freeze starts",
        value: "2027-01-11",
        min: "2027-01-04",
        max: "2027-03-31",
        locale: "en-GB",
        "weekdays-only": true,
        required: true,
      },
    },
    surface: ["value", "min", "max", "weekdays-only", "range", "locale", "required", "disabled"],
    labels: {
      value: "Date",
      min: "Earliest",
      max: "Latest",
      "weekdays-only": "Weekdays only",
      range: "Pick a range",
    },
  },
  "talos-checkbox": {
    scene: Checkbox,
    hints: {
      attributes: [
        {
          name: "checked",
          label: "Checked",
          description: "the starting state; a click changes it and the form follows",
        },
        {
          name: "required",
          description: "unchecked blocks the submit; the edge goes dashed once the person has touched it",
        },
        { name: "disabled", description: "dims to 0.45, blocks the pointer and leaves the box out of the submit" },
      ],
    },
  },
  "talos-color-picker": {
    scene: {
      kind: "field",
      title: "status page · component settings",
      submit: "Save component",
      attrs: { name: "accent", label: "Accent", value: "#3fa7d6" },
      context: { label: "Listed as", id: "cp-name", name: "display_name", value: "Payments API" },
    },
    surface: ["value", "required", "disabled"],
    labels: { value: "Colour (#rrggbb)" },
  },
  "talos-combobox": {
    scene: Combobox,
    surface: ["multiple", "searchable", "required", "disabled", "placeholder", "aria-invalid"],
    labels: {
      "aria-invalid": "Invalid (server)",
    },
  },
  "talos-date-picker": {
    scene: DatePicker,
    surface: ["value", "min", "max", "weekdays-only", "placement", "locale", "range", "required", "disabled"],
    labels: {
      value: "Date",
      min: "Earliest",
      max: "Latest",
      "weekdays-only": "Weekdays only",
      range: "Pick a range",
    },
  },
  "talos-edit-in-place": {
    scene: EditInPlace,
    surface: ["value", "editing", "placeholder", "maxlength", "required", "disabled"],
    labels: {
      value: "Text",
      editing: "Field open",
      maxlength: "Longest text",
      "edit-label": "Action word",
    },
  },
  "talos-expanding-picker": {
    scene: ExpandingPicker,
    surface: ["value", "choose-label", "required", "disabled", "static"],
    labels: {
      value: "Chosen option",
      "choose-label": "Choose button text",
      static: "Still",
    },
  },
  "talos-field": {
    scene: Field,
    hints: {
      text: {
        name: "help",
        label: "Help line",
        selector: ".talos-field__help",
        description: "the metadata line under the control",
      },
      groups: {
        state: { label: "State", default: "neutral", values: ["error", "success"] },
      },
    },
    describe: {
      state:
        "one class on the field recolours the nested control's edge: danger for error, success for a checked value",
    },
  },
  "talos-fieldset": {
    scene: Fieldset,
    hints: {
      text: { name: "legend", label: "Legend", selector: "legend", description: "the caption riding the top rule" },
      attributes: [{ name: "disabled", description: "disables every control inside: none of them is submitted" }],
    },
  },
  "talos-file-upload": {
    scene: {
      kind: "field",
      title: "incident · INC-2041 · db replica lag",
      submit: "File report",
      attrs: {
        name: "attachments",
        label: "Attachments",
        accept: "image/*,.log,.txt",
        multiple: true,
        "max-size": "5242880",
      },
      context: { label: "Title", id: "fu-title", name: "title", value: "Replica lag on db-03" },
      help: "Screenshots and logs, 5 MB each.",
    },
    surface: ["accept", "multiple", "max-size", "button-label", "required", "disabled"],
    labels: {
      accept: "Accepted types",
      multiple: "Several files",
      "max-size": "Largest file (bytes)",
      "button-label": "Button text",
    },
  },
  "talos-input-group": {
    scene: InputGroup,
    hints: {
      text: {
        name: "suffix",
        label: "Suffix",
        selector: ".talos-input-addon--trailing",
        description: "the trailing addon's text",
      },
      groups: {
        size: { label: "Size", default: "auto", values: ["sm", "md", "lg"] },
      },
    },
    describe: {
      size: "auto keeps the padding-driven height; sm 36px, md 40px, lg 48px match the button heights",
    },
  },
  "talos-input": {
    scene: Input,
    hints: {
      groups: {
        state: { label: "State", default: "neutral", values: ["error", "success"] },
        size: { label: "Size", default: "auto", values: ["sm", "md", "lg"] },
      },
      attributes: [
        {
          name: "required",
          description: "an empty value blocks the submit; the edge turns red once the person has touched it",
        },
        { name: "readonly", description: "shown and submitted, not editable" },
        { name: "disabled", description: "dims to 0.5, blocks the cursor and leaves the value out of the submit" },
      ],
    },
    describe: {
      state: "the cut and hairline in the state colour: danger for error, success for a checked value",
      size: "auto keeps the padding-driven height (45.6px); sm 36px, md 40px, lg 48px match the button heights",
    },
  },
  "talos-money-input": {
    scene: MoneyInput,
    surface: ["value", "currency", "locale", "step", "min", "max", "required", "readonly", "disabled", "aria-invalid"],
    labels: {
      value: "Amount",
      min: "Lowest",
      max: "Highest",
      step: "Step (shows the buttons)",
      precision: "Decimals",
      "aria-invalid": "Invalid (server)",
    },
  },
  "talos-number-field": {
    scene: {
      kind: "field",
      title: "deploy settings · api-gateway",
      submit: "Save settings",
      attrs: { name: "replicas", label: "Replicas", value: "3", min: "1", max: "20", required: true },
      context: { label: "Service", id: "nf-service", name: "service", value: "api-gateway", readonly: true },
      help: "1 to 20 instances, behind the load balancer.",
    },
    surface: ["value", "min", "max", "step", "precision", "required", "readonly", "disabled", "aria-invalid"],
    labels: {
      value: "Number",
      min: "Lowest",
      max: "Highest",
      step: "Step",
      precision: "Decimals",
      "aria-invalid": "Invalid (server)",
    },
  },
  "talos-number-pad": {
    scene: NumberPad,
    surface: ["value", "max", "max-length", "placeholder", "locale", "required", "disabled"],
    labels: {
      value: "Number",
      max: "Largest",
      "max-length": "Most digits",
    },
  },
  "talos-one-time-code": {
    scene: OneTimeCode,
    surface: ["value", "length", "mode", "required", "disabled", "aria-invalid"],
    labels: {
      value: "Code",
      length: "Cells",
      mode: "Characters",
      "aria-invalid": "Wrong code (server)",
    },
  },
  "talos-password-field": {
    scene: PasswordField,
    surface: ["strength", "strength-labels", "show-label", "hide-label", "caps-label"],
    labels: {
      strength: "Strength meter",
      "strength-labels": "Strength words (0-4)",
      "show-label": "Reveal button name",
      "hide-label": "Hide button name",
      "caps-label": "Caps Lock hint",
    },
  },
  "talos-phone-number": {
    scene: {
      kind: "field",
      title: "incident · INC-2041 · db replica lag",
      submit: "File report",
      attrs: { name: "oncall_phone", label: "On-call contact", country: "NL", value: "+31612345678", required: true },
      context: { label: "Title", id: "pn-title", name: "title", value: "Replica lag on db-03" },
      help: "Paged first if the incident escalates.",
    },
    surface: ["value", "country", "countries", "locale", "placeholder", "required", "disabled", "aria-invalid"],
    labels: {
      value: "Number (E.164)",
      countries: "Countries offered",
      "aria-invalid": "Invalid (server)",
    },
  },
  "talos-radio": {
    scene: Radio,
    hints: {
      attributes: [
        {
          name: "checked",
          label: "Checked",
          description: "the starting choice; checking one radio unchecks the others of its name",
        },
        { name: "required", description: "no choice in the group blocks the submit" },
        { name: "disabled", description: "dims to 0.45 and takes this option out of the group" },
      ],
    },
  },
  "talos-range-slider": {
    scene: {
      kind: "field",
      title: "deploy settings · api-gateway",
      submit: "Save settings",
      attrs: {
        name: "replicas",
        label: "Autoscale between",
        min: "1",
        max: "20",
        value: "2,8",
        "low-label": "Fewest replicas",
        "high-label": "Most replicas",
      },
      context: { label: "Service", id: "rs-service", name: "service", value: "api-gateway", readonly: true },
      help: "Scales on CPU above 70% for 3 minutes.",
    },
    surface: ["value", "min", "max", "step", "unit", "format", "disabled"],
    labels: {
      value: "Low,high",
      min: "Lowest",
      max: "Highest",
      "low-label": "Low thumb name",
      "high-label": "High thumb name",
    },
  },
  ".talos-range": {
    scene: RangeBlock,
    hints: {
      attributes: [
        { name: "disabled", description: "dims the track and thumb and leaves the value out of the submit" },
      ],
    },
  },
  "talos-rating": {
    scene: Rating,
    surface: ["value", "max", "step", "required", "readonly", "disabled"],
    labels: {
      value: "Score",
      max: "Marks",
      step: "Step (1 or 0.5)",
    },
  },
  "talos-select": {
    scene: Select,
    hints: {
      groups: {
        state: { label: "State", default: "neutral", values: ["error", "success"] },
        size: { label: "Size", default: "auto", values: ["sm", "md", "lg"] },
      },
      attributes: [
        { name: "required", description: "an empty first option blocks the submit" },
        { name: "disabled", description: "dims to 0.5, blocks the cursor and leaves the value out of the submit" },
      ],
    },
    describe: {
      state: "the edge in the state colour: danger for error, success for a checked value",
      size: "auto keeps the padding-driven height; sm 36px, md 40px, lg 48px match the button heights",
    },
  },
  "talos-signature-pad": {
    scene: {
      kind: "field",
      title: "change request · CR-311 · kernel patch round",
      submit: "Approve change",
      attrs: { name: "signature", label: "Signature", required: true },
      context: { label: "Approver", id: "sp-approver", name: "approver", value: "Ops lead, eu-west" },
    },
    surface: ["stroke-width", "ink", "clear-label", "required", "disabled"],
    labels: {
      "stroke-width": "Line width (px)",
      ink: "Ink colour (CSS)",
      "clear-label": "Clear button text",
    },
  },
  "talos-switch": {
    scene: Switch,
    hints: {
      attributes: [
        { name: "checked", label: "On", description: "the starting state; a click changes it and the form follows" },
        { name: "disabled", description: "dims to 0.45, blocks the pointer and leaves the switch out of the submit" },
      ],
    },
  },
  "talos-tag-input": {
    scene: {
      kind: "field",
      title: "incident · INC-2041 · db replica lag",
      submit: "File report",
      attrs: { name: "labels", label: "Labels", value: "database,eu-west", placeholder: "Add a label" },
      context: { label: "Title", id: "ti-title", name: "title", value: "Replica lag on db-03" },
      help: "Enter or a comma adds a label.",
    },
    surface: ["value", "max", "placeholder", "required", "disabled", "aria-invalid"],
    labels: {
      value: "Tags (comma list)",
      max: "Most tags",
      "aria-invalid": "Invalid (server)",
    },
  },
  "talos-time-picker": {
    scene: {
      kind: "field",
      title: "maintenance window · MW-118",
      submit: "Schedule window",
      attrs: {
        name: "start",
        label: "Start",
        value: "02:00",
        step: "15",
        min: "00:00",
        max: "05:00",
        locale: "en-GB",
        required: true,
      },
      context: { label: "Date", id: "tp-date", type: "date", name: "date", value: "2027-01-12" },
      help: "Quiet hours: 00:00 to 05:00, in 15-minute steps.",
    },
    surface: ["value", "step", "min", "max", "hour-cycle", "locale", "required", "disabled"],
    labels: {
      value: "Time (HH:MM)",
      step: "Minute step",
      min: "Earliest",
      max: "Latest",
      "hour-cycle": "Clock",
    },
  },
  "talos-wheel-picker": {
    scene: {
      kind: "field",
      title: "maintenance window · MW-118",
      submit: "Schedule window",
      attrs: { name: "duration", label: "Duration", min: "15", max: "240", step: "15", value: "60", unit: "min" },
      context: { label: "Window", id: "wp-name", name: "window", value: "Kernel patch round" },
    },
    surface: ["value", "options", "min", "max", "step", "rows", "unit", "disabled"],
    labels: {
      value: "Selected row",
      options: "Rows (value:Label, …)",
      min: "First number",
      max: "Last number",
      step: "Number step",
      rows: "Visible rows",
      static: "Still",
    },
  },
} satisfies Record<string, Scenario>;

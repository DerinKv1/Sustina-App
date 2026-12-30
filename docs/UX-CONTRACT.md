# Sustina UX contract

The dashboard is a Turkish operations tool. Its loss analytics are dated demo measurements, not live facility telemetry. Changing facility, product group or period updates the same scoped dataset across the KPIs, charts and detail table. A missing measurement, measured zero and missing comparison use separate labels. The current and prior date ranges remain visible. Daily and weekly views preserve the same measured total.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
| --- | --- | --- | --- | --- |
| Select/Listbox | Native HTML select and AppContext filter state | DESIGN.md and AppContext.tsx | native | keyboard and popup |
| Scrollbar | src/index.css | DESIGN.md and runtime CSS | internal table overflow | computed style and narrow viewport |
| Toast | AppContext showToast and application toast surface | AppContext.tsx | success / info / warning | visible feedback |
| Read-only table | Semantic HTML table inside its own scroll region | LossSourcesPage.tsx | native | keyboard focus and narrow viewport |

## Chart access

Visible legends, the Pareto threshold summary and table carry the core measurements. The Trend disclosure provides a native date or week select and the numeric values for that bucket without hover. With reduced motion, charts and values remain visible without drawing or scrolling animations. Reports retain their existing workflow and are separate from on-screen analytics.

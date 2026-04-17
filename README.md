# HNG14 Frontend Wizards — Stage 1a
## Advanced Todo Item Card

An interactive, stateful, accessible Todo Item Card built with vanilla HTML, CSS, and JavaScript. This is an upgrade from the Stage 0 single card — now featuring edit mode, status transitions, priority changes, expand/collapse behaviour, and dynamic time handling.



## Live Demo

🔗 **Live URL:** `https://justinaenayio-idu.github.io/Advance-To-Do-Card`

## Repository

📁 **GitHub Repo:** `https://github.com/justinaenayio-idu/Advance-To-Do-Card`



## Running Locally

```bash
git clone https://github.com/justinaenayio-idu/Advance-To-Do-Card.git
Open index.html in your browser
   — or use VS Code Live Server for best results




## Project Structure

```
ADVANCE-TO-D0-HNG14-FRONTEND/
├── index.html      # Card markup — all data-testid attributes, semantic HTML
├── style.css       # Design system — dark theme, all visual states, responsive
└── app.js          # All behaviour — state, edit mode, status, collapse, timer
```



## What Changed from Stage 0

### New Features Added

| Feature | Description |
|---|---|
| Edit mode | Clicking Edit opens a form pre-filled with current values. Save updates the card. Cancel restores previous values. |

| Status control | Dropdown to switch between Pending, In Progress, and Done — synced with the checkbox |

| Priority indicator | Coloured left-border accent on the card that changes with priority (red=High, amber=Medium, blue=Low) |

| Expand/collapse | Long descriptions collapse to 3 lines with a "Show more" toggle |

| Overdue indicator | Red pulsing badge appears automatically when the due date has passed |

| Time remaining states | Now shows granular text: "Due in 45 minutes", "Overdue by 2 hours", "Completed" |

| Status transitions | Checkbox ↔ dropdown stay fully in sync at all times |


### Stage 0 data-testids (all preserved)
`test-todo-card`, `test-todo-title`, `test-todo-description`, `test-todo-priority`, `test-todo-due-date`, `test-todo-time-remaining`, `test-todo-status`, `test-todo-complete-toggle`, `test-todo-tags`, `test-todo-tag-work`, `test-todo-tag-urgent`, `test-todo-edit-button`, `test-todo-delete-button`


### Stage 1a New data-testids
`test-todo-edit-form`, `test-todo-edit-title-input`, `test-todo-edit-description-input`, `test-todo-edit-priority-select`, `test-todo-edit-due-date-input`, `test-todo-save-button`, `test-todo-cancel-button`, `test-todo-status-control`, `test-todo-priority-indicator`, `test-todo-expand-toggle`, `test-todo-collapsible-section`, `test-todo-overdue-indicator`



## Design Decisions

- **Theme:** Dark slate (`#181c27`) background with electric teal (`#28d9b0`) accent — chosen for high contrast and a distinctive modern feel

- **Fonts:** Syne (bold geometric headings) paired with Instrument Sans (clean readable body)

- **Priority indicator:** Left-border accent rather than a floating dot — more visible and less intrusive

- **Status as dropdown:** Gives users direct control without needing to use the checkbox, keeping both in sync via a single `applyStatus()` function

- **Collapse threshold:** Descriptions over 120 characters collapse automatically — prevents card from becoming too tall on load

- **`[hidden]` CSS override:** Added `[hidden] { display: none !important }` to ensure the overdue indicator's `display: flex` does not fight the HTML `hidden` attribute



## Accessibility Notes

- All interactive elements have visible `:focus-visible` rings

- Checkbox has both a visible label ("Complete") and `aria-label="Mark task as complete"`

- Status dropdown has a `.sr-only` label and `aria-label`

- Expand toggle uses `aria-expanded` and `aria-controls` pointing to the collapsible section's `id`

- Time remaining uses `aria-live="polite"` and `aria-atomic="true"` for screen reader announcements

- Overdue indicator uses `role="status"` and `aria-live="polite"`

- All form fields in edit mode have `<label for="">` associations

- Tab order: checkbox (1) → status control (2) → expand toggle (3) → edit (4) → delete (5)

- Cancel → Save order preserved in edit mode

- Focus returns to Edit button when edit mode closes (save or cancel)

- WCAG AA contrast: primary text 14.9:1, secondary 5.9:1, hint text 3.8:1



## Known Limitations

- **Delete is a dummy action** — the spec for Stage 1 requires `alert("Delete clicked")` as a placeholder. No actual deletion occurs. This is intentional per spec.

- **Due date is hardcoded** — set to `2026-04-30T18:00:00Z`. Can be changed via the Edit form.

- **No persistent storage** — state resets on page refresh. localStorage could be added in a future stage.

- **Single task only** — this is a single card component, not a full task manager app.

- **`datetime-local` input** — browser rendering varies slightly across Chrome, Firefox, and Safari.



## Built With

- HTML5 (semantic elements — `article`, `h2`, `p`, `time`, `ul`, `button`, `form`, `select`)

- CSS3 (custom properties, grid, flexbox, `@keyframes`, `mask-image`)

- Vanilla JavaScript ES6+ (no frameworks or dependencies)



## Author

**Justina Enayio-Idu**
HNG14 Frontend Wizards Track — Stage 1a
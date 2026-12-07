<script lang="ts">
  import PageHeader from '$lib/components/PageHeader.svelte';
</script>

<PageHeader
  eyebrow="Principles"
  title="Guiding principles"
  lede="Space and symmetry are construction rules, not preferences. They bind the docs pages and the example scenes, and each rule names its reference case and the check that makes it enforceable."
/>

<div class="prose">
  <p>
    The kit is minimalist. Symmetry is the load-bearing visual signal: the eye reads an unequal inset
    as a defect before it reads the label. Every space decision is either symmetrical or carries a
    named reason. A one-off margin is not a style choice. It is debt that shows up as a crooked page
    later.
  </p>

  <h2>Scope</h2>
  <p>
    These principles cover the docs pages and the example scenes. The navigation rail is anchored to
    the left edge and is the named exception to block centring. The content column beside it caps at
    <code>--fw-breakpoint-design</code> (1400px) and centres in the remaining width. Every kit page
    shares one frame: the header and top-level blocks fill that column, and prose caps at 78ch from
    the same start edge. Example scenes use <code>AppShell</code>, which caps at
    <code>--fw-breakpoint-max</code> and centres. When a rule says "page", it means both.
  </p>

  <h2>1. Self-contained boxes default to equal insets</h2>
  <ul>
    <li>A framed, self-contained box uses equal inline insets and equal block insets.</li>
    <li>
      Joined regions attach without a duplicated edge: an accordion summary and its content, a table
      and its caption.
    </li>
    <li>
      Hierarchy indentation owns the inline-start edge. TreeView keeps the inline-end inset fixed as
      depth grows.
    </li>
    <li>A bare asymmetry in a self-contained box is a defect.</li>
  </ul>

  <h2>2. One page rhythm</h2>
  <ul>
    <li>
      Every page header adds 32px below itself: <code>--fw-space-5</code> plus
      <code>--fw-space-3</code>. The docs shell expresses it as one margin. A scene expresses it as
      the root gap plus the header margin.
    </li>
    <li>
      Top-level blocks repeat the header gap: 32px, <code>--fw-space-5</code> plus
      <code>--fw-space-3</code>.
    </li>
    <li>
      Scene headers carry <code>margin-block-end: var(--fw-space-3)</code> on top of the scene root
      gap. Every scene header text wrapper caps at <code>max-width: 60ch</code>.
    </li>
    <li>
      Internal reading rhythm (prose section gaps, component gaps) is a separate scale. It never
      changes the page rhythm.
    </li>
    <li>No page owns a private page-level margin. If the gap is needed, every page gets it.</li>
  </ul>

  <h2>3. Centre the block, not the text</h2>
  <ul>
    <li>The navigation rail anchors left. It is the named exception to block centring.</li>
    <li>
      The docs content column caps at <code>--fw-breakpoint-design</code> and centres in the
      remaining width.
    </li>
    <li>
      Every kit page fills the content column with its header and top-level blocks. No page owns a
      narrower or centred frame.
    </li>
    <li>
      Prose caps at 78ch from the page start edge, so a reading column stays readable without moving
      the page frame.
    </li>
    <li>
      <code>AppShell</code> is the scene reference: <code>min(100%, --fw-breakpoint-max)</code> with
      <code>margin: 0 auto</code>.
    </li>
    <li>
      Left-aligned prose and form columns remain valid when their start edge aligns with the page
      grid.
    </li>
    <li>
      Example scenes render without the docs inner cap, so the <code>AppShell</code> chrome spans the
      viewport. Its bar caps at <code>--fw-breakpoint-max</code>.
    </li>
    <li>Centring a block and centring its text are different decisions.</li>
  </ul>

  <h2>4. Sibling cards end-align</h2>
  <ul>
    <li>Cards intended to share a grid row align on the start and end edges.</li>
    <li>
      The grid's stretch behaviour sets the row height. Use <code>Card fill</code> when the body must
      distribute the surplus.
    </li>
    <li>Stacked mobile layouts are exempt.</li>
    <li>Reference case: the Intake Checks and Lines to count cards.</li>
  </ul>

  <h2>5. Overlays centre on the named anchor</h2>
  <ul>
    <li>A popover wider than its trigger centres on its named anchor, not the trigger button.</li>
    <li>When both inline edges fit, centre on the anchor.</li>
    <li>
      On inline overflow, clamp to the viewport gutter or use a defined fallback alignment. "Drift"
      is not a behaviour.
    </li>
    <li>Flip along the preferred placement axis only when that side lacks space.</li>
    <li>Reference case: <code>DatePicker</code> anchors its calendar to the field row.</li>
    <li>
      Known deviation: <code>Popover</code> clamps its width but not its inline position at the
      viewport edge. Add a gutter clamp and edge tests before relying on the fallback.
    </li>
  </ul>

  <h2>6. Asymmetry needs a named affordance</h2>
  <ul>
    <li>An asymmetric inset is allowed only when an affordance owns the space.</li>
    <li>Record the affordance and the invariant it preserves in the table below.</li>
    <li>Control adornments reserve trailing space while preserving the text start edge.</li>
    <li>
      Border compensation is required only where equal border-to-content insets are intended. The
      Alert is the worked example: a 3px accent bar replaces 1px of the frame, and 2px is trimmed from
      the start padding, so both insets measure 17px.
    </li>
    <li>Add every new exception to the table in the same change.</li>
  </ul>

  <h2>7. One type scale per page role</h2>
  <ul>
    <li>
      Every kit page uses <code>PageHeader</code>: display-1 title, body-xxs eyebrow, body-m lede.
    </li>
    <li>
      Section headings are display-3 (<code>h2</code>) and display-4 (<code>h3</code>). The global
      stylesheet sets both.
    </li>
    <li>Narrative copy, card copy and lists use body-s at 1.5 line height.</li>
    <li>Supporting data uses body-xs: tables, asset cards and token lists.</li>
    <li>Captions, eyebrows and labels use body-xxs. An eyebrow is uppercase with tracking.</li>
    <li>Inline code is mono at 0.875em, never a fixed page size.</li>
    <li>Scene headers are the named exception: display-2 title with a body-s lede.</li>
  </ul>

  <h2>How to check it</h2>

  <h3>Automated gates</h3>
  <ul>
    <li>
      <code>npm test</code> asserts every scene header carries
      <code>margin-block-end: var(--fw-space-3)</code> and every header text wrapper caps at
      <code>max-width: 60ch</code>.
    </li>
    <li>
      <code>npm test</code> also asserts every kit page imports <code>PageHeader</code>, the global
      scale sets display-3 for <code>h2</code> and display-4 for <code>h3</code>, and inline code
      stays on the 0.875em ratio.
    </li>
    <li>
      <code>npm test</code> also asserts the header and top-level blocks share
      <code>--docs-page-gap</code>, prose caps at 78ch with no auto margin, and no kit page declares
      its own <code>.block</code> frame or nav border.
    </li>
    <li><code>npm run check</code> reports zero errors and zero warnings.</li>
    <li><code>npm run contrast</code> and <code>npm run tokens</code> are unchanged.</li>
  </ul>

  <h3>Manual browser review</h3>
  <p>At 1440 and 420, light and dark, plus the 900 and 767 breakpoint edges:</p>
  <ul>
    <li>
      the nav rail sits flush with the left edge and the content column is centred in the remaining
      width;
    </li>
    <li>page left padding equals page right padding, within 1px;</li>
    <li>card text insets equal left and right, within 1px;</li>
    <li>the header-to-content gap and the top-level block gap are 32px on every page, within 1px;</li>
    <li>
      every page header and top-level block shares the content column's start and end edges, within
      1px;
    </li>
    <li>prose stops at 78ch from the page start edge, within 1px;</li>
    <li>every navigation item shares one box; the active item does not shift its text, within 1px;</li>
    <li>the Intake Checks and Lines to count cards share a bottom edge, within 1px;</li>
    <li>the DatePicker popover centre equals the field-row centre, within 1px;</li>
    <li>page headers, section headings, body copy and inline code match the type scale on every kit page;</li>
    <li><code>document.scrollWidth</code> is less than or equal to the viewport width.</li>
  </ul>
  <p>
    Screenshot review covers non-geometric visual changes. A geometry change that cannot be measured
    is not done.
  </p>

  <h2>Named intentional asymmetries</h2>
  <div class="table-wrap">
    <table class="stack-table">
      <thead>
        <tr><th>Case</th><th>Affordance</th><th>Invariant preserved</th></tr>
      </thead>
      <tbody>
        <tr>
          <td data-label="Case">Select trailing padding</td>
          <td data-label="Affordance">Dropdown arrow</td>
          <td data-label="Invariant">Text start edge stays on the field inset.</td>
        </tr>
        <tr>
          <td data-label="Case">Alert start padding</td>
          <td data-label="Affordance">3px status accent</td>
          <td data-label="Invariant">
            Border-to-content insets both measure 17px: 14px + 3px start, 16px + 1px end.
          </td>
        </tr>
        <tr>
          <td data-label="Case">Tabs bottom margin</td>
          <td data-label="Affordance">2px selected underline</td>
          <td data-label="Invariant">The underline sits on the 1px list rule.</td>
        </tr>
        <tr>
          <td data-label="Case">TreeView start padding</td>
          <td data-label="Affordance">Hierarchy depth</td>
          <td data-label="Invariant">The start edge encodes depth; the end inset stays fixed.</td>
        </tr>
        <tr>
          <td data-label="Case">Accordion content</td>
          <td data-label="Affordance">Joined to its summary</td>
          <td data-label="Invariant">
            No duplicated top edge; the content keeps the summary's inline inset.
          </td>
        </tr>
        <tr>
          <td data-label="Case">Tag trailing padding</td>
          <td data-label="Affordance">Dismiss control</td>
          <td data-label="Invariant">
            Non-dismissible tags use equal insets; the dismiss control owns the trailing edge.
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <h2>Known deviations</h2>
  <ul>
    <li><code>Popover</code> does not clamp its inline position at the viewport edge. See rule 5.</li>
    <li>The docs pages' internal prose rhythm uses its own scale. See rule 2.</li>
  </ul>
</div>

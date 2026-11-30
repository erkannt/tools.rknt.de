<script lang="ts">
  import { fixed, paramRanges, wavelength } from "./lib/constants";
  import { formatIndex, type Params } from "./lib/layers";

  let { params = $bindable() }: { params: Params } = $props();
</script>

<section class="stack" aria-labelledby="layers-heading" style="--stack-space: var(--space-2xs)">
  <h2 id="layers-heading">Layers</h2>

  <!-- Each slider is named by its row and column headers, e.g. "Gold Thickness (nm)". -->
  <table aria-labelledby="layers-heading">
    <thead>
      <tr>
        <th scope="col">Layer</th>
        <th scope="col" id="index-col">Refractive index</th>
        <th scope="col" id="thickness-col">Thickness (nm)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row" id="cytosol-row">Cytosol</th>
        <td>
          <div class="control control-above">
            <output for="cytosol-ri">{params.cytosolIndex.toFixed(3)}</output>
            <input type="range" id="cytosol-ri" aria-labelledby="cytosol-row index-col" {...paramRanges.cytosolIndex} bind:value={params.cytosolIndex} />
          </div>
        </td>
        <td><span class="value">∞</span></td>
      </tr>
      <tr>
        <th scope="row">Membrane</th>
        <td>{formatIndex(fixed.membraneIndex)}</td>
        <td><span class="value">{fixed.membraneThickness}</span></td>
      </tr>
      <tr>
        <th scope="row" id="media-row">Media</th>
        <td>{formatIndex(fixed.mediaIndex)}</td>
        <td>
          <div class="control control-before">
            <output for="media-thickness">{params.mediaThickness}</output>
            <input type="range" id="media-thickness" aria-labelledby="media-row thickness-col" {...paramRanges.mediaThickness} bind:value={params.mediaThickness} />
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row" id="gold-row">Gold</th>
        <td>{formatIndex(fixed.goldIndex)}</td>
        <td>
          <div class="control control-before">
            <output for="gold-thickness">{params.goldThickness}</output>
            <input type="range" id="gold-thickness" aria-labelledby="gold-row thickness-col" {...paramRanges.goldThickness} bind:value={params.goldThickness} />
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row" id="chromium-row">Chromium</th>
        <td>{formatIndex(fixed.chromiumIndex)}</td>
        <td>
          <div class="control control-before">
            <output for="chromium-thickness">{params.chromiumThickness}</output>
            <input type="range" id="chromium-thickness" aria-labelledby="chromium-row thickness-col" {...paramRanges.chromiumThickness} bind:value={params.chromiumThickness} />
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row">Coverslip</th>
        <td>{formatIndex(fixed.coverslipIndex)}</td>
        <td><span class="value">∞</span></td>
      </tr>
    </tbody>
  </table>
</section>

<section class="stack" aria-labelledby="light-heading" style="--stack-space: var(--space-xs)">
  <h2 id="light-heading">Light</h2>

  <p>Wavelength: {wavelength} nm</p>
</section>

<style>
  table {
    --value-width: 4ch;
    inline-size: 100%;
    border-collapse: collapse;
    font-size: var(--step--2);
    font-variant-numeric: tabular-nums;
  }

  th,
  td {
    padding: var(--space-3xs) var(--space-2xs);
    text-align: start;
    vertical-align: middle;
  }

  th:first-child,
  td:first-child {
    padding-inline-start: 0;
  }

  th:last-child,
  td:last-child {
    padding-inline-end: 0;
  }

  thead th {
    vertical-align: bottom;
    border-block-end: 1px solid currentColor;
  }

  tbody tr + tr {
    border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  }

  /* Slider and its value. */
  .control {
    display: grid;
    align-items: center;
    gap: var(--space-3xs) var(--space-2xs);
  }

  /* Value stacked above the slider. */
  .control-above {
    grid-template-columns: minmax(0, 1fr);
  }

  /* Value to the left of the slider, right-aligned so the sliders line up. */
  .control-before {
    grid-template-columns: var(--value-width) minmax(0, 1fr);

    output {
      text-align: end;
    }
  }

  /* Static thickness values, right-aligned with the slider values above and below. */
  .value {
    display: inline-block;
    inline-size: var(--value-width);
    text-align: end;
  }

  /* A percentage width stops the browser's default slider width from setting
     the table's minimum width, which overflowed narrow phones. */
  input[type="range"] {
    inline-size: 100%;
    min-inline-size: 0;
    margin: 0;
    /* Taller hit area; the track and thumb stay centred and unchanged.
       WCAG 2.2 SC 2.5.8 (AA) minimum target size: 24 × 24 CSS px. */
    block-size: 24px;
  }

  /* Touchscreens: WCAG 2.2 SC 2.5.5 (AAA) / Apple HIG 44 × 44 px, so the
     sliders in adjacent rows are separate finger-sized targets. */
  @media (pointer: coarse) {
    input[type="range"] {
      block-size: 44px;
    }
  }
</style>

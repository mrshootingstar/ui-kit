/**
 * The plain-HTML structure of `<Select native>`, for a picker built without React (such as inside a
 * rich-text editor's node view). The kit's CSS styles it as it styles the component; a test keeps the
 * two in step. Add `data-disabled="true"`, `data-invalid="true"` or `data-required="true"` to the root
 * for those states, and the `kit-field__description` / `kit-field__error` parts after the container.
 */
export const nativeSelectSnippet = `<div class="kit-select kit-field" data-native="true">
  <div class="kit-select__container kit-field__container">
    <label class="kit-field__label kit-select__label" for="language">Language</label>
    <div class="kit-select__trigger">
      <select id="language" class="kit-select__native">
        <option value="ts">TypeScript</option>
        <option value="py">Python</option>
      </select>
      <span class="kit-mark kit-select__chevron" data-mark="chevron" aria-hidden="true"></span>
    </div>
  </div>
</div>`;

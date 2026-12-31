import stylelint from 'stylelint';

/**
 * `kit/font-tokens`: `font-family`, `font-size` and `font-weight` read a token (`var()`) or
 * `inherit`. Declarations inside `@font-face` are exempt: a self-hosted face is declared by its
 * literal name and weight range.
 */
export const ruleName = 'kit/font-tokens';

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (property, value) => `${property}: ${value} must read a token with var() or inherit`,
});

const insideFontFace = (node) => {
  for (let parent = node.parent; parent; parent = parent.parent)
    if (parent.type === 'atrule' && parent.name.toLowerCase() === 'font-face') return true;
  return false;
};

const rule = (enabled) => (root, result) => {
  if (!enabled) return;
  root.walkDecls(/^font-(family|size|weight)$/i, (declaration) => {
    if (/^(var\(|inherit)/.test(declaration.value) || insideFontFace(declaration)) return;
    stylelint.utils.report({ result, ruleName, node: declaration, message: messages.rejected(declaration.prop, declaration.value) });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;

export default stylelint.createPlugin(ruleName, rule);

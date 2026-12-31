import stylelint from 'stylelint';

/**
 * `kit/token-prefix`: every `var()` reads a kit token (`--kit-*`) or one of the project's own
 * prefixes: `'kit/token-prefix': [true, { allowPrefixes: ['--app-'] }]`.
 */
export const ruleName = 'kit/token-prefix';

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (name, allowed) => `var(${name}) must read a token starting with ${allowed.join(' or ')}`,
});

const rule = (enabled, options = {}) => (root, result) => {
  if (!enabled) return;
  const allowed = ['--kit-', ...(options.allowPrefixes ?? [])];
  root.walkDecls((declaration) => {
    for (const [, name] of declaration.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (allowed.some((prefix) => name.startsWith(prefix))) continue;
      stylelint.utils.report({ result, ruleName, node: declaration, word: name, message: messages.rejected(name, allowed) });
    }
  });
};

rule.ruleName = ruleName;
rule.messages = messages;

export default stylelint.createPlugin(ruleName, rule);

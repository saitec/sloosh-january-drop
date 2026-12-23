/**
 * React calls whatever an effect returns as its cleanup. An expression body
 * returns its value: `useEffect(() => el.scrollIntoView())` returns a promise
 * in newer Chrome, and React then crashes with "destroy is not a function".
 * Only a cleanup (`() => () => …`) may be an effect's expression body.
 */
const EFFECT = /^use(Layout|Insertion)?Effect$/;

function calleeName(callee) {
  if (callee.type === "Identifier") return callee.name;
  if (callee.type === "MemberExpression" && callee.property.type === "Identifier") {
    return callee.property.name;
  }
  return null;
}

const blockBody = {
  meta: {
    type: "problem",
    docs: { description: "Give an effect callback a block body." },
    messages: {
      blockBody: "Give the effect a block body: React calls what it returns as its cleanup.",
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const name = calleeName(node.callee);
        if (!name || !EFFECT.test(name)) return;
        for (const arg of node.arguments) {
          if (
            arg.type === "ArrowFunctionExpression" &&
            arg.expression &&
            arg.body.type !== "ArrowFunctionExpression"
          ) {
            context.report({ node: arg, messageId: "blockBody" });
          }
        }
      },
    };
  },
};

export default {
  meta: { name: "effect" },
  rules: { "block-body": blockBody },
};

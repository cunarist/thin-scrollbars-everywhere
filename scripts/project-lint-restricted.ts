/**
 * The `project` plugin's `restricted-types` rule, which bans TypeScript's
 * `readonly` in every form.
 *
 * @module
 */

import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

import type { ProjectRule } from "./project-lint-types.ts";

/** A node that may carry a `readonly` modifier. */
type ReadonlyNode =
  | TSESTree.PropertyDefinition
  | TSESTree.TSIndexSignature
  | TSESTree.TSParameterProperty
  | TSESTree.TSPropertySignature;

/** Type names that only add `readonly` to `Array`, `Map`, and `Set`. */
const READONLY_TYPE_NAMES: Set<string> = new Set<string>([
  "ReadonlyArray",
  "ReadonlyMap",
  "ReadonlySet",
]);

/** Whether a name is one of the readonly collection types. */
function isReadonlyName(name: string): boolean {
  return READONLY_TYPE_NAMES.has(name);
}

/**
 * Whether a type name or heritage expression names a readonly collection
 * type, bare (`ReadonlyArray`) or through `globalThis`.
 */
function namesReadonlyType(
  node: TSESTree.EntityName | TSESTree.Expression,
): boolean {
  if (node.type === AST_NODE_TYPES.Identifier) {
    return isReadonlyName(node.name);
  }
  if (node.type === AST_NODE_TYPES.TSQualifiedName) {
    return (
      node.left.type === AST_NODE_TYPES.Identifier &&
      node.left.name === "globalThis" &&
      isReadonlyName(node.right.name)
    );
  }
  return (
    node.type === AST_NODE_TYPES.MemberExpression &&
    !node.computed &&
    node.object.type === AST_NODE_TYPES.Identifier &&
    node.object.name === "globalThis" &&
    node.property.type === AST_NODE_TYPES.Identifier &&
    isReadonlyName(node.property.name)
  );
}

/**
 * `restricted-types` - bans the `readonly` modifier and type operator, and the
 * `ReadonlyArray`, `ReadonlyMap`, and `ReadonlySet` types, as a type
 * reference, through `globalThis`, or in an `extends` or `implements` clause.
 */
export const restrictedTypesRule: ProjectRule = {
  meta: {
    type: "suggestion",
    docs: { description: "Disallow the readonly keyword" },
    schema: [],
    messages: {
      readonly: "Do not use the readonly keyword.",
      readonlyType: "Use `T[]`, `Map`, or `Set` instead of the readonly types.",
    },
  },
  create: (context) => {
    const checkModifier = (node: ReadonlyNode): void => {
      if (node.readonly) {
        context.report({ node, messageId: "readonly" });
      }
    };
    const checkHeritage = (
      node: TSESTree.TSClassImplements | TSESTree.TSInterfaceHeritage,
    ): void => {
      if (namesReadonlyType(node.expression)) {
        context.report({ node, messageId: "readonlyType" });
      }
    };
    return {
      PropertyDefinition: checkModifier,
      TSIndexSignature: checkModifier,
      TSParameterProperty: checkModifier,
      TSPropertySignature: checkModifier,
      TSTypeOperator: (node: TSESTree.TSTypeOperator): void => {
        if (node.operator === "readonly") {
          context.report({ node, messageId: "readonly" });
        }
      },
      TSTypeReference: (node: TSESTree.TSTypeReference): void => {
        if (namesReadonlyType(node.typeName)) {
          context.report({ node, messageId: "readonlyType" });
        }
      },
      TSInterfaceHeritage: checkHeritage,
      TSClassImplements: checkHeritage,
    };
  },
};

/**
 * Types shared by the `project` plugin's rules in `project-lint-*.ts`.
 *
 * @module
 */

import type {
  LanguageOptions,
  Position,
  RuleDefinition,
  RuleDefinitionTypeOptions,
  RuleVisitor,
  TextSourceCode,
} from "@eslint/core";
import type { TSESTree } from "@typescript-eslint/types";

/** Reads every comment in the file. */
export type GetAllComments = () => TSESTree.Comment[];

/** Turns a character index into a line and column. */
export type GetLocFromIndex = (index: number) => Position;

/**
 * The source code both hosts hand a rule: its text, plus the comment list and
 * the index to position lookup ESLint and Oxlint each implement on it.
 */
export interface ProjectSourceCode extends TextSourceCode {
  getAllComments: GetAllComments;
  getLocFromIndex: GetLocFromIndex;
}

/**
 * ESLint's default rule type parameters except the options, which each rule
 * sets itself, and except that a report points at a TypeScript-ESTree node
 * and comments are readable.
 */
export interface ProjectRuleBaseTypes extends RuleDefinitionTypeOptions {
  LangOptions: LanguageOptions;
  Code: ProjectSourceCode;
  Visitor: RuleVisitor;
  Node: TSESTree.Node;
  MessageIds: string;
  ExtRuleDocs: unknown;
}

/** The types of a rule that takes no options, as every project rule here. */
export interface ProjectRuleTypes extends ProjectRuleBaseTypes {
  RuleOptions: never[];
}

/** A repo-local rule, in ESLint's standard `create` form. */
export type ProjectRule = RuleDefinition<ProjectRuleTypes>;

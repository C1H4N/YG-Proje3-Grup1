import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import globals from "globals";
import ts from "typescript-eslint";

export default ts.config(
  { ignores: ["dist/", "node_modules/", "hoca-belgeleri/", "kisisel/"] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
  { files: ["web/**"], languageOptions: { globals: globals.browser } },
  { files: ["server/**", "tests/**", "*.ts", "*.js"], languageOptions: { globals: globals.node } },
);

/**
 * The line, in a drill's script, between the declared data and the query.
 *
 * A drill's `signature` declares the tables and their rows; the token answer is
 * the query. A drill's second example changes the data, so its `setup` has to
 * run *after* the declaration and *before* the query — and neither the sandbox
 * page nor `runDrill(source, examples)` knows where that boundary is inside the
 * script it is given.
 *
 * This marker is it. It is a SQL comment, so the script stays runnable exactly
 * as the editor shows it, and it is language-neutral, so both locales see the
 * same line.
 */
export const DATA_MARKER = '-- data';

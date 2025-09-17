import { minify as terserMinify, MinifyOutput } from "terser";

type MinifyProps = {
  lang: string;
  codeToMinify: string; // Ensure this is always expected to be a string
};

export default async function minify({
  lang,
  codeToMinify,
}: MinifyProps): Promise<string> {
  const supportedLanguages = ["js"];
  const isSupported = supportedLanguages.includes(lang);

  if (!isSupported) {
    return `Sorry, we do not currently support ${lang}. Please contact github/@Ultra23Ahan for suggestions for languages to add.`;
  }

  // --- Add a crucial check here ---
  if (typeof codeToMinify !== "string" || codeToMinify.trim() === "") {
    // If the input is not a string or is empty/whitespace only,
    // Terser will likely fail parsing it.
    // Return an empty string or an appropriate error message.
    console.warn("Minify function received non-string or empty codeToMinify.");
    return ""; // Or throw new Error("Input code cannot be empty or invalid type.");
  }
  // --- End of crucial check ---

  try {
    // Terser's minify function returns a Promise
    const result: MinifyOutput = await terserMinify(
      { "input.js": codeToMinify },
      {
        ecma: "es6",
        mangle: {
          toplevel: true, // This is crucial for renaming top-level variables and functions
          keep_classnames: false,
          keep_fnames: false,
        },
        compress: {
          collapse_vars: true,
          dead_code: true, // Set to true to remove dead code

          // Other compress options you might want to keep or add:
          conditionals: true,
          unused: true, // This is also important for dead code removal related to unused variables/functions
          // pure_getters: true,
          passes: 2, // Sometimes running multiple passes can optimize further
        },
        // You can configure Terser options here for more fine-grained control.
        // For a basic minification, default options are often good.
        // Example: compress: {}, mangle: true,
      },
    );

    if (result.code !== undefined && result.code !== null) {
      // Check for undefined/null explicitly
      return result.code;
    } else if (result.error) {
      // If Terser encounters an error (e.g., syntax error in the input code)
      // The error object typically has name, message, and line/col.
      // You can make the error message more descriptive if needed.
      throw new Error(`Terser Minification Error: ${result.error.message}`);
    } else {
      // This case might happen if codeToMinify is empty and no errors,
      // but result.code is also undefined/null.
      // Returning an empty string is reasonable here.
      return "e";
    }
  } catch (error: Error) {
    console.error("Minification failed unexpectedly:", error);
    // You might want to return a more user-friendly error message or re-throw
    return `Error during minification: ${error.message}`;
  }
}

// // --- Example Usage (for testing) ---
// async function testMinify() {
//   console.log("--- Test Case 1: Valid JS Code ---");
//   const jsCode = `
//     // This is a comment
//     function hello(  name ) {
//       /* Another comment */
//       console.log ( "Hello, " + name + "!"); // A greeting
//       let x = 1 + 2;
//     }
//     hello("World");
//   `;
//   const minifiedCode = await minify({ lang: "js", codeToMinify: jsCode });
//   console.log("Original Code:\n", jsCode);
//   console.log("\nMinified Code:\n", minifiedCode); // Expected: minified JS

//   console.log("\n--- Test Case 2: Unsupported Language ---");
//   const unsupportedLangCode = await minify({
//     lang: "python",
//     codeToMinify: "print('hello')",
//   });
//   console.log("Unsupported Language Output:\n", unsupportedLangCode); // Expected: error message

//   console.log("\n--- Test Case 3: Invalid JS Syntax (Expected Error) ---");
//   const invalidJsCode = `function invalid( {`; // Syntax error
//   const errorOutput = await minify({ lang: "js", codeToMinify: invalidJsCode });
//   console.log("Invalid JS Code Output:\n", errorOutput); // Expected: error message from catch block

//   console.log("\n--- Test Case 4: Empty String Input ---");
//   const emptyCode = await minify({ lang: "js", codeToMinify: "" });
//   console.log("Empty Code Output:\n", emptyCode); // Expected: empty string

//   console.log(
//     "\n--- Test Case 5: Null Input (TypeScript will typically prevent this via type, but good to show) ---",
//   );
//   // @ts-ignore: Intentionally passing null to test robustness if types are bypassed
//   const nullCode = await minify({ lang: "js", codeToMinify: null });
//   console.log("Null Code Output:\n", nullCode); // Expected: empty string (due to our new check)

//   console.log("\n--- Test Case 6: Undefined Input ---");
//   // @ts-ignore: Intentionally passing undefined
//   const undefinedCode = await minify({ lang: "js", codeToMinify: undefined });
//   console.log("Undefined Code Output:\n", undefinedCode); // Expected: empty string (due to our new check)
// }

// // Call the test function
// testMinify();

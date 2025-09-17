"use client";
import { ThemeChangerButton } from "@/components/theme-changer-button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight } from "lucide-react";
import minify from "@/lib/converter";
import { useRef, useState, useEffect } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useCopyToClipboard } from "@/lib/hooks/use-copy-to-clipboard";
export default function Home() {
  const input = useRef<HTMLTextAreaElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const [lang, setLang] = useState("js");
  const [copyToClipboard] = useCopyToClipboard();
  const [minified, setMinified] = useState("");
  // copy button clicking things START
  const [copyButtonClicked, setCopyButtonClicked] = useState(false);
  const [copyButtonMinWidth, setCopyButtonMinWidth] = useState<
    number | undefined
  >(undefined);
  // copy button clicking things END

  async function handleConvert() {
    if (input.current) {
      // check if ref.current is not null
      try {
        // Await the promise returned by the async minify function
        const minifiedCode = await minify({
          lang: lang,
          codeToMinify: input.current.value.trim(),
        });
        setMinified(minifiedCode);

        if (output.current) {
          output.current.value = minifiedCode;
        }
      } catch (error) {
        console.error("Error during minification in component:", error);
        if (output.current) {
          output.current.value = `Error: ${error instanceof Error ? error.message : String(error)}`;
        }
      }
    }
  }
  async function handleCopy() {
    if (output.current) {
      copyToClipboard(minified);
    }
  }
  useEffect(() => {
    if (copyButtonClicked) {
      const timer = setTimeout(() => {
        setCopyButtonClicked(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [copyButtonClicked]);
  useEffect(() => {
    if (copyButton.current) {
      setCopyButtonMinWidth(copyButton.current.offsetWidth);
    }
  }, []);

  return (
    <>
      <div className="fixed top-4 right-4 z-50">
        <ThemeChangerButton />
      </div>
      <Label htmlFor="language" className="mb-4">
        Select Language To Minify:
      </Label>
      <RadioGroup id="language" onValueChange={setLang} value={lang}>
        <div className="flex flex-row gap-2">
          <RadioGroupItem id="js" value="js" />
          <Label htmlFor="js">JavaScript</Label>
        </div>
        <div className="flex flex-row gap-2">
          <RadioGroupItem id="py" value="py" />
          <Label htmlFor="py">Python</Label>
        </div>
      </RadioGroup>

      <main className="flex items-center justify-center gap-0 px-24 pt-24 pb-0 sm:flex-col md:flex-row lg:flex-row">
        <div className="flex flex-col items-center">
          <label htmlFor="input">Input</label>
          <Textarea
            ref={input}
            placeholder="Type something..."
            className="m-4 h-30 w-96"
            id="input"
          />
        </div>
        <ArrowRight className="m-4 h-6 w-6" />
        <div className="flex flex-col items-center">
          <label htmlFor="output">Output</label>
          <Textarea
            ref={output}
            placeholder="Minified code will appear here..."
            className="m-4 h-30 w-96"
            readOnly // Make the output textarea read-only
            id="output"
          />
        </div>
      </main>
      <div className="flex h-fit w-full flex-row justify-center">
        <button
          onClick={handleConvert}
          className="m-4 rounded-2xl bg-blue-600 p-4 text-white hover:bg-blue-500 active:bg-blue-400"
        >
          Convert
        </button>
        {copyButtonClicked ? (
          // if it is clicked, it should show the copied text
          <button
            onClick={handleCopy}
            className="m-4 flex flex-row justify-center gap-2 rounded-2xl bg-blue-600 p-4 text-white hover:bg-blue-500 active:bg-blue-400"
            style={{
              minWidth: copyButtonMinWidth ? `${copyButtonMinWidth}px` : "auto",
            }}
          >
            <span>Copied</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              enableBackground="new 0 0 64 64"
              fill="currentColor"
              className="w-6"
            >
              <path d="M32,2C15.431,2,2,15.432,2,32c0,16.568,13.432,30,30,30c16.568,0,30-13.432,30-30C62,15.432,48.568,2,32,2z M25.025,50l-0.02-0.02L24.988,50L11,35.6l7.029-7.164l6.977,7.184l21-21.619L53,21.199L25.025,50z" />
            </svg>
          </button>
        ) : (
          // if its not clicked, it should show the "Copy Output" text
          <button
            onClick={() => {
              handleCopy();
              setCopyButtonClicked(true);
            }}
            className="m-4 rounded-2xl bg-blue-600 p-4 text-white hover:bg-blue-500 active:bg-blue-400"
            ref={copyButton}
          >
            Copy Output
          </button>
        )}
      </div>
    </>
  );
}

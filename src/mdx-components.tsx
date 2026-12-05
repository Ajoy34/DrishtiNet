import type { MDXComponents } from "mdx/types";

/** Styles for article bodies (src/content/eye-health/*.mdx). */
const components: MDXComponents = {
  h2: (props) => <h2 className="mt-10 mb-3 text-xl font-bold text-primary" {...props} />,
  h3: (props) => <h3 className="mt-6 mb-2 text-lg font-semibold" {...props} />,
  p: (props) => <p className="my-4" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-1 pl-6" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-1 pl-6" {...props} />,
  a: (props) => <a className="text-primary underline underline-offset-4" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-6 rounded-lg border border-dashed border-cta bg-cta/10 p-4 text-sm" {...props} />
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}

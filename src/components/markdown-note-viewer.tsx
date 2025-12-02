"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import mermaid from "mermaid";
import { Copy, Check } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Types pour les graphiques math-plot
interface MathPlotData {
  type?: "line" | "bar" | "area" | "pie";
  data: Array<Record<string, number | string>>;
  xKey?: string;
  yKeys?: string[];
  title?: string;
  colors?: string[];
}

// Couleurs par défaut pour les graphiques
const DEFAULT_COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7300",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
];

// ===============================
// Composant MermaidBlock
// ===============================
function MermaidBlock({ chart }: { chart: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef(`mermaid-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    const renderChart = async () => {
      if (!chart || !containerRef.current) return;

      try {
        // Initialiser Mermaid avec taille contrôlée
        mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "loose",
          fontFamily: "system-ui, sans-serif",
          fontSize: 14,
          flowchart: {
            htmlLabels: true,
            useMaxWidth: true,
            curve: "basis",
            padding: 12,
            nodeSpacing: 40,
            rankSpacing: 40,
          },
          sequence: {
            useMaxWidth: true,
            boxMargin: 8,
            boxTextMargin: 6,
            noteMargin: 8,
            messageMargin: 30,
            width: 120,
            height: 40,
          },
          classDiagram: {
            useMaxWidth: true,
          },
          stateDiagram: {
            useMaxWidth: true,
          },
          er: {
            useMaxWidth: true,
          },
          pie: {
            useMaxWidth: true,
          },
          gantt: {
            useMaxWidth: true,
            barHeight: 20,
            fontSize: 12,
          },
        });

        const { svg } = await mermaid.render(idRef.current, chart.trim());
        setSvg(svg);
        setError(null);
      } catch (err) {
        console.error("Mermaid render error:", err);
        setError(err instanceof Error ? err.message : "Erreur de rendu Mermaid");
      }
    };

    renderChart();
  }, [chart]);

  if (error) {
    return (
      <div className="mermaid-error p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg my-4">
        <p className="text-red-600 dark:text-red-400 text-sm font-medium">
          Erreur Mermaid: {error}
        </p>
        <pre className="mt-2 text-xs text-red-500 dark:text-red-300 overflow-x-auto">
          {chart}
        </pre>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="mermaid-container my-6 flex justify-center overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

// ===============================
// Composant MathPlotBlock
// ===============================
function MathPlotBlock({ jsonData }: { jsonData: string }) {
  const [plotData, setPlotData] = useState<MathPlotData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const parsed = JSON.parse(jsonData);
      setPlotData(parsed);
      setError(null);
    } catch (err) {
      setError("JSON invalide pour le graphique");
      console.error("Math-plot parse error:", err);
    }
  }, [jsonData]);

  if (error || !plotData) {
    return (
      <div className="math-plot-error p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg my-4">
        <p className="text-amber-600 dark:text-amber-400 text-sm font-medium">
          {error || "Données de graphique manquantes"}
        </p>
      </div>
    );
  }

  const { type = "line", data, xKey = "x", yKeys = ["y"], title, colors = DEFAULT_COLORS } = plotData;

  const renderChart = () => {
    switch (type) {
      case "bar":
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Legend />
            {yKeys.map((key, idx) => (
              <Bar key={key} dataKey={key} fill={colors[idx % colors.length]} />
            ))}
          </BarChart>
        );

      case "area":
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Legend />
            {yKeys.map((key, idx) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                fill={colors[idx % colors.length]}
                stroke={colors[idx % colors.length]}
                fillOpacity={0.3}
              />
            ))}
          </AreaChart>
        );

      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={yKeys[0]}
              nameKey={xKey}
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {data.map((_, idx) => (
                <Cell key={`cell-${idx}`} fill={colors[idx % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        );

      case "line":
      default:
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Legend />
            {yKeys.map((key, idx) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={colors[idx % colors.length]}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        );
    }
  };

  return (
    <div className="math-plot-container my-6 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      {title && (
        <h4 className="text-center text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
          {title}
        </h4>
      )}
      <ResponsiveContainer width="100%" height={300}>
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
}

// ===============================
// Composant CodeBlock avec copie
// ===============================
function CodeBlock({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  const handleCopy = useCallback(async () => {
    if (codeRef.current) {
      const text = codeRef.current.textContent || "";
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  // Détecter le langage depuis la classe
  const language = className?.replace(/language-/, "") || "";

  return (
    <div className="code-block-wrapper relative group my-4">
      {language && (
        <div className="code-language absolute top-0 left-0 px-3 py-1 text-xs font-mono text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-tl-lg rounded-br-lg border-b border-r border-slate-200 dark:border-slate-700">
          {language}
        </div>
      )}
      <button
        onClick={handleCopy}
        className="copy-button absolute top-2 right-2 p-2 rounded-md bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Copier le code"
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4 text-slate-600 dark:text-slate-300" />
        )}
      </button>
      <code ref={codeRef} className={className} {...props}>
        {children}
      </code>
    </div>
  );
}

// ===============================
// Préprocesseur pour syntaxe @@@
// ===============================
function preprocessMarkdown(content: string): string {
  let processed = content;

  // Transformer @@@mermaid{...}@@@ en blocs code mermaid standard
  processed = processed.replace(
    /@@@mermaid\{([\s\S]*?)\}@@@/g,
    (_, diagram) => `\`\`\`mermaid\n${diagram.trim()}\n\`\`\``
  );

  // Transformer @@@language...@@@ en blocs code standard
  processed = processed.replace(
    /@@@(\w+)\n([\s\S]*?)@@@/g,
    (_, lang, code) => `\`\`\`${lang}\n${code.trim()}\n\`\`\``
  );

  return processed;
}

// ===============================
// Extraire les blocs math-plot
// ===============================
interface MathPlotMatch {
  id: string;
  json: string;
}

function extractMathPlots(content: string): { processed: string; plots: MathPlotMatch[] } {
  const plots: MathPlotMatch[] = [];
  let plotIndex = 0;

  const processed = content.replace(
    /@@@math-plot\{([\s\S]*?)\}@@@/g,
    (_, json) => {
      const id = `__MATH_PLOT_${plotIndex++}__`;
      plots.push({ id, json: json.trim() });
      return `<div data-math-plot="${id}"></div>`;
    }
  );

  return { processed, plots };
}

// ===============================
// Composant principal MarkdownNoteViewer
// ===============================
interface MarkdownNoteViewerProps {
  content: string;
}

export function MarkdownNoteViewer({ content }: MarkdownNoteViewerProps) {
  const [mounted, setMounted] = useState(false);

  // Préprocesser le contenu
  const { processedContent, mathPlots } = useMemo(() => {
    const preprocessed = preprocessMarkdown(content);
    const { processed, plots } = extractMathPlots(preprocessed);
    return { processedContent: processed, mathPlots: plots };
  }, [content]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Composants personnalisés pour ReactMarkdown
  const components = useMemo(
    () => ({
      // Gestion des blocs de code
      code({
        inline,
        className,
        children,
        ...props
      }: {
        inline?: boolean;
        className?: string;
        children?: React.ReactNode;
      } & React.HTMLAttributes<HTMLElement>) {
        const match = /language-(\w+)/.exec(className || "");
        const language = match ? match[1] : "";

        // Si c'est un bloc Mermaid
        if (!inline && language === "mermaid" && mounted) {
          const chartContent = String(children).replace(/\n$/, "");
          return <MermaidBlock chart={chartContent} />;
        }

        // Si c'est inline
        if (inline) {
          return (
            <code className="inline-code px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-sm font-mono text-pink-600 dark:text-pink-400" {...props}>
              {children}
            </code>
          );
        }

        // Bloc de code normal avec coloration
        return <CodeBlock className={className} {...props}>{children}</CodeBlock>;
      },

      // Wrapper pre pour les blocs de code
      pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
        return (
          <pre
            className="code-pre overflow-x-auto rounded-lg bg-slate-900 dark:bg-slate-950 p-4 text-sm"
            {...props}
          >
            {children}
          </pre>
        );
      },

      // Gestion des div pour math-plot
      div({
        children,
        ...props
      }: React.HTMLAttributes<HTMLDivElement> & { "data-math-plot"?: string }) {
        const mathPlotId = props["data-math-plot"];
        if (mathPlotId && mounted) {
          const plot = mathPlots.find((p) => p.id === mathPlotId);
          if (plot) {
            return <MathPlotBlock jsonData={plot.json} />;
          }
        }
        return <div {...props}>{children}</div>;
      },

      // Style des tableaux
      table({ children, ...props }: React.HTMLAttributes<HTMLTableElement>) {
        return (
          <div className="table-wrapper overflow-x-auto my-6">
            <table
              className="min-w-full border-collapse border border-slate-300 dark:border-slate-600"
              {...props}
            >
              {children}
            </table>
          </div>
        );
      },

      th({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) {
        return (
          <th
            className="border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 px-4 py-2 text-left font-semibold"
            {...props}
          >
            {children}
          </th>
        );
      },

      td({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) {
        return (
          <td
            className="border border-slate-300 dark:border-slate-600 px-4 py-2"
            {...props}
          >
            {children}
          </td>
        );
      },

      // Style des blockquotes
      blockquote({ children, ...props }: React.HTMLAttributes<HTMLQuoteElement>) {
        return (
          <blockquote
            className="border-l-4 border-primary pl-4 italic text-slate-600 dark:text-slate-400 my-4"
            {...props}
          >
            {children}
          </blockquote>
        );
      },

      // Style des liens
      a({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
        return (
          <a
            href={href}
            className="text-blue-600 dark:text-blue-400 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
            {...props}
          >
            {children}
          </a>
        );
      },

      // Style des images
      img({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
        return (
          <figure className="my-6">
            <img
              src={src}
              alt={alt}
              className="max-w-full h-auto rounded-lg shadow-md mx-auto"
              {...props}
            />
            {alt && (
              <figcaption className="text-center text-sm text-slate-500 dark:text-slate-400 mt-2 italic">
                {alt}
              </figcaption>
            )}
          </figure>
        );
      },

      // Style des listes
      ul({ children, ...props }: React.HTMLAttributes<HTMLUListElement>) {
        return (
          <ul className="list-disc pl-6 my-4 space-y-2" {...props}>
            {children}
          </ul>
        );
      },

      ol({ children, ...props }: React.HTMLAttributes<HTMLOListElement>) {
        return (
          <ol className="list-decimal pl-6 my-4 space-y-2" {...props}>
            {children}
          </ol>
        );
      },

      li({ children, ...props }: React.HTMLAttributes<HTMLLIElement>) {
        return (
          <li className="leading-relaxed" {...props}>
            {children}
          </li>
        );
      },

      // Style des titres
      h1({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
        return (
          <h1
            className="text-3xl font-bold mt-8 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700"
            {...props}
          >
            {children}
          </h1>
        );
      },

      h2({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
        return (
          <h2
            className="text-2xl font-bold mt-6 mb-3 pb-1 border-b border-slate-100 dark:border-slate-800"
            {...props}
          >
            {children}
          </h2>
        );
      },

      h3({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
        return (
          <h3 className="text-xl font-semibold mt-5 mb-2" {...props}>
            {children}
          </h3>
        );
      },

      h4({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
        return (
          <h4 className="text-lg font-semibold mt-4 mb-2" {...props}>
            {children}
          </h4>
        );
      },

      // Style des paragraphes
      p({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
        return (
          <p className="my-3 leading-relaxed" {...props}>
            {children}
          </p>
        );
      },

      // Ligne horizontale
      hr(props: React.HTMLAttributes<HTMLHRElement>) {
        return (
          <hr
            className="my-8 border-t-2 border-slate-200 dark:border-slate-700"
            {...props}
          />
        );
      },
    }),
    [mounted, mathPlots]
  );

  return (
    <div className="markdown-document">
      <article className="markdown-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex, rehypeHighlight, rehypeRaw]}
          components={components}
        >
          {processedContent}
        </ReactMarkdown>
      </article>
    </div>
  );
}

// 页首入口遵循试听区顺序，方法导航、概览和详情按同一开关显示。
import { useEffect, useRef, useState } from "react";
import AudioDemo from "./AudioDemo";
import { demoSections, methodOverviewEnabled } from "./demoConfig";
import { optimizedImageUrl } from "./imageAssets";

type MethodPanel = "coarse-extractor" | "tfgca-lgm" | null;

const abstractText =
  "Direction of arrival (DOA) is a natural cue for multichannel directional speech extraction (DSE), but its few global geometric variables are mismatched with dense time-frequency acoustic representations, limiting the performance of existing DSE methods. We propose CORE-DSE, a coarse extraction and refinement framework that addresses this representation-granularity mismatch. Specifically, the Coarse Extractor (CE) combines Time-Frequency Gated Cross-Attention (TF-GCA), which models the relevance of DOA to individual time-frequency units, with a Local Gated Mixer (LGM) to produce direction-aware spectral and spatial representations. A Fine Enhancer (FE) then suppresses residual interference and restores target speech. Experiments show that CORE-DSE consistently outperforms physics-informed and generic DOA conditioning baselines while incurring only marginal computational overhead. Effective directional fusion yields greater gains than increasing model capacity, and CE consistently improves performance across different enhancement backbones.";

const authors = [
  "Yifei Yang",
  "Wentao Hua",
  "Jizhe Lu",
  "Leyan Yang",
  "Jun Gao",
  "Yuxiang Hu",
  "Changbao Zhu",
  "Jing Lu",
];

interface MethodDialogProps {
  panel: MethodPanel;
  onClose: () => void;
  onPanelChange: (panel: Exclude<MethodPanel, null>) => void;
}

/** 在原论文图之间提供逐层深入的方法结构浏览。 */
function MethodDialog({ panel, onClose, onPanelChange }: MethodDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (panel && !dialog.open) dialog.showModal();
    if (!panel && dialog.open) dialog.close();
  }, [panel]);

  return (
    <dialog
      ref={dialogRef}
      className="method-dialog"
      aria-labelledby="method-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="dialog-shell">
        <div className="dialog-topbar">
          <div>
            <span className="section-kicker">Method detail</span>
            <h2 id="method-dialog-title">
              {panel === "tfgca-lgm" ? "TF-GCA and LGM" : "Inside the Coarse Extractor"}
            </h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close method detail">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {panel === "coarse-extractor" ? (
          <div className="dialog-content">
            <div className="paper-figure paper-figure--detail">
              <img src={optimizedImageUrl("./assets/paper/figure2-coarse-extractor.png")} alt="Detailed architecture of the Coarse Extractor" />
            </div>
            <button className="primary-button" type="button" onClick={() => onPanelChange("tfgca-lgm")}>
              Inspect TF-GCA and LGM
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        ) : (
          <div className="dialog-content">
            <div className="module-grid">
              <figure className="module-card" aria-label="Time-Frequency Gated Cross-Attention">
                <img src={optimizedImageUrl("./assets/paper/figure3-tfgca.png")} alt="Architecture of Time-Frequency Gated Cross-Attention" />
              </figure>
              <figure className="module-card module-card--lgm" aria-label="Local Gated Mixer">
                <img src={optimizedImageUrl("./assets/paper/figure3-lgm.png")} alt="Architecture of the Local Gated Mixer" />
              </figure>
            </div>
            <button className="text-button" type="button" onClick={() => onPanelChange("coarse-extractor")}>
              <span aria-hidden="true">←</span>
              Back to the Coarse Extractor
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

/** 渲染 CORE-DSE 论文展示页及目标语音试听内容。 */
export default function App() {
  const [methodPanel, setMethodPanel] = useState<MethodPanel>(null);

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="CORE-DSE Audio-Demo-Page home">
          <img className="brand-icon" src={`${import.meta.env.BASE_URL}favicon.svg`} width={28} height={28} alt="" aria-hidden="true" />
          <span className="brand-text"><span>CORE-DSE</span>{" "}<span>Audio-Demo-Page</span></span>
        </a>
        <nav aria-label="Page sections">
          <a href="#abstract">Abstract</a>
          {methodOverviewEnabled && <a href="#method">Method</a>}
          <a className="nav-audio-link" href="#audio-demo">Audio Demo</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="paper-title">
          <div className="hero-copy">
            <h1 id="paper-title">
              <span className="paper-name">CORE-DSE</span>{" "}
              <span className="paper-title-copy">Coarse Extraction and Refinement with Time-Frequency Gated Cross-Attention for Directional Speech Extraction</span>
            </h1>
            <p className="authors">{authors.join(" · ")}</p>
            <div className="affiliations">
              <p><sup>1</sup> Key Laboratory of Modern Acoustics, Nanjing University, Nanjing, China</p>
              <p><sup>2</sup> NJU-Horizon Intelligent Audio Lab, Horizon Robotics, Beijing, China</p>
              <a href="https://github.com/Muefy/CORE-DSE" target="_blank" rel="noopener noreferrer">
                {/* GitHub Octicons · mark-github-16 */}
                <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
                </svg>
                Code Repository
              </a>
            </div>
            <div className="hero-audio-links" aria-label="Listen to audio samples">
              {demoSections.map(({ id, title }) => (
                <a key={id} className="hero-audio-link" href={`#${id}`}>
                  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 3.5a.8.8 0 0 1 1.2-.7l9 6.5a.85.85 0 0 1 0 1.4l-9 6.5a.8.8 0 0 1-1.2-.7z" /></svg>
                  {title}
                </a>
              ))}
            </div>
          </div>

        </section>

        <section className="abstract-section" id="abstract" aria-labelledby="abstract-title">
          <div className="section-heading">
            <h2 id="abstract-title">Abstract</h2>
          </div>
          <div className="abstract-card">
            <p>{abstractText}</p>
            <p className="index-terms">
              <strong>Index Terms:</strong> Directional speech extraction, microphone arrays, direction of arrival, cross-attention
            </p>
          </div>
        </section>

        {methodOverviewEnabled && <section className="method-section" id="method" aria-labelledby="method-title">
          <div className="section-heading">
            <h2 id="method-title">Method overview</h2>
          </div>

          <div className="method-layout">
            <div className="overview-card">
              <div className="figure-toolbar">
                <div><span>Figure 1</span><strong>CORE-DSE overview</strong></div>
                <button className="text-button" type="button" onClick={() => setMethodPanel("coarse-extractor")}>
                  Open detail <span aria-hidden="true">↗</span>
                </button>
              </div>
              <div className="paper-figure paper-figure--overview">
                <img src={optimizedImageUrl("./assets/paper/figure1-overview.png")} alt="Overview of the CORE-DSE framework" />
              </div>
            </div>
          </div>
        </section>}

        <section className="demo-section" id="audio-demo" aria-labelledby="audio-demo-title">
          <div className="section-heading">
            <h2 id="audio-demo-title">Audio Demo</h2>
          </div>

          <AudioDemo />
        </section>
      </main>
      {methodOverviewEnabled && <MethodDialog panel={methodPanel} onClose={() => setMethodPanel(null)} onPanelChange={setMethodPanel} />}
    </>
  );
}

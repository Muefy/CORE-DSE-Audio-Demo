// 展示 RealMC 三人实录中的两种参考和 SpatialNet-CORE 输出，仅读取模型的 P808_MOS。
// 清单独立加载并可重试，图片和原生播放器复用主试听区的缓存与播放逻辑。
import type { ReactNode } from "react";
import { optimizedImageUrl } from "./imageAssets";

const realSceneId = "real-01_0001";
const excerptDurationS = 8.8;
const scoreDurationS = 10;

interface RealMedia {
  audio: string;
  spectrogram: string;
  metrics?: { P808_MOS: number };
}

interface RealSpeaker {
  id: string;
  index: number;
  azimuthDeg: number;
  elevationDeg: number;
  distanceM: number;
  transcript: string;
  nearField: RealMedia;
  farField: RealMedia;
  core: RealMedia;
}

export interface RealRecording {
  id: typeof realSceneId;
  startS: number;
  scoreDurationS: number;
  durationS: number;
  sampleRateHz: number;
  mixture: RealMedia;
  speakers: RealSpeaker[];
}

export interface RealTrack {
  key: string;
  label: string;
  accessibilityLabel: string;
  kind: "unprocessed" | "clean" | "enhanced";
  audio: string;
  spectrogram: string;
  durationS: number;
  p808Mos?: number;
}

interface RealRecordingsProps {
  recording?: RealRecording;
  error?: string;
  onRetry: () => void;
  renderTrack: (track: RealTrack) => ReactNode;
}

let recordingCache: RealRecording | undefined;
let recordingRequest: Promise<RealRecording> | undefined;

/** 拼接实录资产路径，兼容本地预览和仓库子路径部署。 */
function realAssetUrl(relativePath: string): string {
  return `${import.meta.env.BASE_URL}assets/scenes/${realSceneId}/${relativePath}`;
}

/** 核对试听区间和完整评分时长，避免误配参考语音。 */
function parseRecording(raw: unknown): RealRecording {
  const recording = raw as RealRecording;
  const finite = (value: unknown) => typeof value === "number" && Number.isFinite(value);
  const media = (value: RealMedia | undefined) => [value?.audio, value?.spectrogram].every((path) =>
    typeof path === "string" && path.length > 0 && !path.startsWith("/") && !path.includes("..") && !path.includes(":") && !path.includes("\\")
  );
  if (
    recording?.id !== realSceneId || recording.startS !== 0 || recording.durationS !== excerptDurationS ||
    recording.scoreDurationS !== scoreDurationS || recording.sampleRateHz !== 16000 ||
    !media(recording.mixture) || !Array.isArray(recording.speakers) || recording.speakers.length !== 3 ||
    recording.speakers.some((speaker, index) =>
      speaker.id !== `ID${index + 1}` || speaker.index !== index + 1 ||
      !finite(speaker.azimuthDeg) || !finite(speaker.elevationDeg) || !finite(speaker.distanceM) ||
      typeof speaker.transcript !== "string" || !speaker.transcript.trim() ||
      !media(speaker.nearField) || !media(speaker.farField) ||
      !media(speaker.core) || !finite(speaker.core.metrics?.P808_MOS)
    )
  ) throw new Error("Real recording metadata is incomplete or the speaker order is invalid.");
  return recording;
}

/** 缓存实录清单和正在进行的请求，失败时允许明确重新读取。 */
export function loadRealRecording(retry = false): Promise<RealRecording> {
  if (retry) recordingCache = undefined;
  if (recordingCache) return Promise.resolve(recordingCache);
  if (recordingRequest) return recordingRequest;
  recordingRequest = fetch(realAssetUrl("manifest.json"), { signal: AbortSignal.timeout(15000), cache: retry ? "reload" : "default" })
    .then(async (response) => {
      if (!response.ok) throw new Error(`Real recording metadata could not be loaded (${response.status}).`);
      const recording = parseRecording(await response.json());
      recordingCache = recording;
      return recording;
    })
    .finally(() => { recordingRequest = undefined; });
  return recordingRequest;
}

/** 只向统一调度器注册十条展示音轨及对应图片，不读取六通道源音频。 */
export function realRecordingMedia(recording: RealRecording): { images: string[]; audio: string[] } {
  const media = [recording.mixture, ...recording.speakers.flatMap((speaker) => [speaker.nearField, speaker.farField, speaker.core])];
  return {
    images: media.map((entry) => optimizedImageUrl(realAssetUrl(entry.spectrogram))),
    audio: media.map((entry) => realAssetUrl(entry.audio)),
  };
}

/** 构建具有独立进度和明确说话人标签的实录音轨。 */
function realTrack(recording: RealRecording, media: RealMedia, key: string, label: string, kind: RealTrack["kind"], speaker?: RealSpeaker): RealTrack {
  return {
    key: `${recording.id}:${key}`,
    label,
    accessibilityLabel: speaker ? `Speaker ${speaker.index} ${label}` : `Real recording ${label}`,
    kind,
    audio: realAssetUrl(media.audio),
    spectrogram: optimizedImageUrl(realAssetUrl(media.spectrogram)),
    durationS: recording.durationS,
    p808Mos: kind === "enhanced" ? media.metrics?.P808_MOS : undefined,
  };
}

/** 在每位说话人的两种参考语音下方居中展示对应的提取结果。 */
export default function RealRecordings({ recording, error, onRetry, renderTrack }: RealRecordingsProps) {
  return (
    <div className="real-recording-content">
      <div className="real-recording-description">
        <p>This challenging recording features <strong>three speakers simultaneously reading different passages in Mandarin</strong>. To test generalization to real-world conditions, we trained SpatialNet-CORE on the simulated data described in the paper without fine-tuning on real recordings.</p>
        <dl>
          <div><dt>Unprocessed</dt><dd>The mixture was recorded at the reference microphone (channel 0) using the same array configuration as in our simulations.</dd></div>
          <div><dt>Close-talking Speech</dt><dd>Each speaker was recorded using a close-talking microphone, and the recordings were enhanced using TF-GridNet.</dd></div>
          <div><dt>Far-field Reference (50 ms)</dt><dd>Each speaker’s close-talking speech was projected onto the far-field reference microphone (channel 0) using an FIR filter truncated to 50 ms. <strong>This is the target signal for SpatialNet-CORE.</strong></dd></div>
        </dl>
      </div>
      {error ? (
        <div className="scene-message scene-message--error" role="alert"><p>{error}</p><button type="button" className="metric-toggle" onClick={onRetry}>Retry recording</button></div>
      ) : !recording ? (
        <p className="scene-message" role="status">Loading real recording…</p>
      ) : (
        <>
          <div className="real-mixture-grid">
            {renderTrack(realTrack(recording, recording.mixture, "unprocessed", "Unprocessed", "unprocessed"))}
          </div>
          {recording.speakers.map((speaker) => (
            <section className="real-speaker" key={speaker.id} data-speaker-id={speaker.id} aria-labelledby={`real-speaker-${speaker.index}`}>
              <h4 id={`real-speaker-${speaker.index}`}>Speaker {speaker.index}</h4>
              <dl className="acoustic-grid real-position" aria-label={`Speaker ${speaker.index} position`}>
                <div>
                  <dt>Target Position</dt>
                  <dd>
                    <span className="position-coordinate">Azimuth {speaker.azimuthDeg.toFixed(1)}°</span>{" · "}
                    <span className="position-coordinate">Elevation {speaker.elevationDeg.toFixed(1)}°</span>{" · "}
                    <span className="position-coordinate">Distance {speaker.distanceM.toFixed(2)} m</span>
                  </dd>
                </div>
              </dl>
              <div className="real-speaker-grid">
                {renderTrack(realTrack(recording, speaker.nearField, `${speaker.id}:near-field`, "Close-talking Speech", "clean", speaker))}
                {renderTrack(realTrack(recording, speaker.farField, `${speaker.id}:far-field`, "Far-field Reference (50 ms)", "clean", speaker))}
                {renderTrack(realTrack(recording, speaker.core, `${speaker.id}:core`, "SpatialNet-CORE", "enhanced", speaker))}
              </div>
              <div className="real-transcript" aria-label={`Speaker ${speaker.index} transcript`}>
                <span>Transcript</span>
                <p lang="zh-CN">{speaker.transcript}</p>
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

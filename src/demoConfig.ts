// 统一控制可选内容和试听顺序，关闭区域时保留本地组件与素材。
export const methodOverviewEnabled = false; // 同步控制方法导航、概览和详情弹窗。
export const realRecordingsEnabled = true; // 同步控制实录入口、区域、锚点与媒体加载。

// 页首按钮和试听折叠区共用同一组标题和锚点。
const allDemoSections = [
  { id: "real-recordings", title: "Real Recordings", split: null },
  { id: "easy-samples", title: "Simulated (Easy)", split: "Easy" },
  { id: "hard-samples", title: "Simulated (Hard)", split: "Hard" },
] as const;
export const demoSections = allDemoSections.filter(({ id }) => realRecordingsEnabled || id !== "real-recordings");

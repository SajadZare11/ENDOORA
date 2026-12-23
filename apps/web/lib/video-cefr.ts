export function videoCefrLevel(value: unknown) {
  switch (value) {
    case "A1": case "A2": case "B1": case "B2": case "C1": case "C2":
      return value;
    default:
      return "B1";
  }
}

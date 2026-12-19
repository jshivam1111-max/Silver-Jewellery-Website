export function read(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem("al:fold:" + key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem("al:fold:" + key, JSON.stringify(value));
  } catch {
    /* Private mode keeps the current tab usable. */
  }
}

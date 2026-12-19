export function read(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem("al:v1:" + key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem("al:v1:" + key, JSON.stringify(value));
  } catch {
    /* Private mode keeps the current tab usable. */
  }
}

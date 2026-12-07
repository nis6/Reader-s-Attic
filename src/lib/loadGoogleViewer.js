let promise;

/** Load Google's Embedded Viewer API once, on demand. */
export function loadGoogleViewer() {
  if (promise) return promise;
  promise = new Promise((resolve, reject) => {
    if (window.google?.books?.DefaultViewer) return resolve(window.google.books);
    const script = document.createElement("script");
    script.src = "https://www.google.com/books/jsapi.js";
    script.async = true;
    script.onload = () => {
      window.google.books.load();
      window.google.books.setOnLoadCallback(() => resolve(window.google.books));
    };
    script.onerror = () => {
      promise = undefined;
      reject(new Error("Preview service unavailable"));
    };
    document.head.appendChild(script);
  });
  return promise;
}

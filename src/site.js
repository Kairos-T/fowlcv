// The build writes the configured deployment prefix to the document.
// This keeps navigation working on both custom domains and subdirectory hosts.
export const appBasePath=document.documentElement.dataset.basePath||'/';

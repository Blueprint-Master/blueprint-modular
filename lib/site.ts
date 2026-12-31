/**
 * Public identity of the site, for canonical URLs, social cards and structured data.
 *
 * Never read from the environment: on the production host NEXT_PUBLIC_APP_URL
 * points to Blueprint Maker, and every page that inherited it announced itself
 * as another product.
 */
export const SITE_ORIGIN = "https://blueprint-modular.com";
export const REPOSITORY_URL = "https://github.com/Blueprint-Master/blueprint-modular";
export const NPM_URL = "https://www.npmjs.com/package/@blueprint-modular/core";
export const PYPI_URL = "https://pypi.org/project/blueprint-modular/";
export const MCP_ENDPOINT = "https://mcp.blueprint-modular.com/api/mcp";

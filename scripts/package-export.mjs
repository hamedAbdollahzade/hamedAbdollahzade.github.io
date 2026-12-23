import {readdirSync, readFileSync, writeFileSync} from "node:fs";
import {join, relative, sep} from "node:path";
import {fileURLToPath} from "node:url";
import {zipSync} from "fflate";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const files = Object.create(null);

function collect(directory) {
    for (const entry of readdirSync(directory, {withFileTypes: true})) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
            collect(path);
        } else if (entry.isFile()) {
            const name = relative(root, path).split(sep).join("/");
            files[name] = readFileSync(path);
        }
    }
}

collect(root);
if (!files["index.html"]?.length) throw new Error("Missing or empty out/index.html");

// Preserve Unix file permissions when extracting on shared hosting.
const archive = zipSync(files, {level: 6, os: 3, attrs: 0o100644 * 65536});
writeFileSync(new URL("../webino-host.zip", import.meta.url), archive);
console.log(`Created webino-host.zip with ${Object.keys(files).length} files`);

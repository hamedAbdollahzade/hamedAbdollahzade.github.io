import {chmodSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

function setPermissions(directory) {
    chmodSync(directory, 0o755);

    for (const entry of readdirSync(directory, {withFileTypes: true})) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
            setPermissions(path);
        } else if (entry.isFile()) {
            chmodSync(path, 0o644);
        }
    }
}

setPermissions(fileURLToPath(new URL("../out/", import.meta.url)));

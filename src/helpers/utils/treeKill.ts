import { spawn, exec } from "child_process";
export const treeKill = (pid: number, signal?: string | number) => {
    var tree: { [ppid: number]: number[] } = {};
    var pidsToProcess: any = {};
    tree[pid] = [];
    pidsToProcess[pid] = 1;

    switch (process.platform) {
        case "win32":
            exec("taskkill /pid " + pid + " /T /F");
            break;
        case "darwin":
            buildProcessTree(
                pid,
                tree,
                pidsToProcess,
                (parentPid: string) => {
                    return spawn("pgrep", ["-P", parentPid]);
                },
                () => {
                    killAll(tree, signal);
                },
            );
            break;
        default:
            // Linux
            buildProcessTree(
                pid,
                tree,
                pidsToProcess,
                (parentPid: string) => {
                    return spawn("ps", ["-o", "pid", "--no-headers", "--ppid", parentPid]);
                },
                () => {
                    killAll(tree, signal);
                },
            );
            break;
    }
};

function killAll(tree: any, signal: any) {
    var killed: any = {};
    try {
        Object.keys(tree).forEach(pid => {
            tree[pid].forEach((pidpid: any) => {
                if (!killed[pidpid]) {
                    killPid(pidpid, signal);
                    killed[pidpid] = 1;
                }
            });
            if (!killed[pid]) {
                killPid(pid, signal);
                killed[pid] = 1;
            }
        });
    } catch (err) {
        throw err;
    }
}

function killPid(pid: any, signal: any) {
    try {
        process.kill(parseInt(pid, 10), signal);
    } catch (err) {
        if (err.code !== "ESRCH") throw err;
    }
}

function buildProcessTree(
    parentPid: any,
    tree: any,
    pidsToProcess: any,
    spawnChildProcessesList: any,
    cb: any,
) {
    var ps = spawnChildProcessesList(parentPid);
    var allData = "";
    ps.stdout.on("data", (data: any) => {
        var data = data.toString("ascii");
        allData += data;
    });
    const onClose = (code: number) => {
        delete pidsToProcess[parentPid];

        if (code != 0) {
            // no more parent processes
            if (Object.keys(pidsToProcess).length == 0) {
                cb();
            }
            return;
        }
        const arr = allData.match(/\d+/g);
        if (arr) {
            arr.forEach(pidStr => {
                const pid = parseInt(pidStr, 10);
                tree[parentPid].push(pid);
                tree[pid] = [];
                pidsToProcess[pid] = 1;
                buildProcessTree(pid, tree, pidsToProcess, spawnChildProcessesList, cb);
            });
        }
    };

    ps.on("close", onClose);
}

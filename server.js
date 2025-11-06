const fs = require("fs");
const info = require("package-info");

// config dirs
const dirs = [""];

const cleanPublicPackages = async (dir) => {
  try {
    const rootDir = dir === "master" ? "." : `./${dir}`;
    const nodeModules = fs.readdirSync(`${rootDir}/node_modules`);
    let publicModules = [];
    for (let i = 0; i < nodeModules.length; i++) {
      const nodeModule = nodeModules[i];
      console.log("> Get package info:", nodeModule);
      await info(nodeModule)
        .then((res) => publicModules.push(res))
        .catch(() => {});
    }
    const package = {
      name: dir.replace("/", "-"),
      version: "1.0.0",
      dependencies: {},
      devDependencies: {},
      scripts: {},
    };
    for (let i = 0; i < publicModules.length; i++) {
      const nodeModule = publicModules[i];
      console.log(
        "> Clean package:",
        `${rootDir}/node_modules/${nodeModule.name}`
      );
      if (nodeModule.name !== "package-info") {
        fs.rmSync(`${rootDir}/node_modules/${nodeModule.name}`, {
          recursive: true,
          force: true,
        });
      }
      package.dependencies[nodeModule.name] = nodeModule.version;
    }
    fs.writeFileSync(
      `${rootDir}/package.json`,
      JSON.stringify(package, null, 2)
    );
  } catch (error) {
    console.log("→ main error", error);
  }
};

(async () => {
  for (let i = 0; i < dirs.length; i++) {
    console.log(
      `>>> [${i + 1}/${dirs.length}]: cleanPublicPackages dir`,
      dirs[i]
    );
    await cleanPublicPackages(dirs[i]);
  }
  console.log(">>> DONE !");
})();

// The league math lives in worker/src/compute.cjs, inside the Worker's own
// folder, because the Studio's deploy gate builds the Worker from that folder
// alone. The Node scripts keep reading it from here.
module.exports = require("../worker/src/compute.cjs");

const express = require("express");
const router = express.Router();
const { addJob, getJobs } = require("../controllers/jobs");

router.post("/", addJob);
router.get("/", getJobs);

module.exports = router;

const express = require("express");
const path = require("path");
const cors = require("cors");
const ffmpegPath = require("ffmpeg-static");
const ffmpeg = require("fluent-ffmpeg");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));
app.use("/streams", express.static(path.join(__dirname, "streams")));

const RTSP_STREAMS = [
  { name: "Camera 1", url: "rtsp://103.144.9.10:554/0", output: "cam0.m3u8" },
  { name: "Camera 2", url: "rtsp://103.144.9.10:554/0", output: "cam1.m3u8" },
  { name: "Camera 3", url: "rtsp://103.144.9.10:554/0", output: "cam2.m3u8" },
];

const streamsDir = path.join(__dirname, "streams");
if (!fs.existsSync(streamsDir)) fs.mkdirSync(streamsDir);

RTSP_STREAMS.forEach((cam) => {
  const hlsPath = path.join(streamsDir, cam.output);
  console.log(`Starting FFmpeg for ${cam.name}...`);
  ffmpeg()
    .setFfmpegPath(ffmpegPath)
    .input(cam.url)
    .inputOptions(["-rtsp_transport", "tcp", "-buffer_size", "102400"])
    .outputOptions([
      "-c:v libx264",
      "-preset ultrafast",
      "-tune zerolatency",
      "-c:a aac",
      "-f hls",
      "-hls_time 2",
      "-hls_list_size 5",
      "-hls_flags delete_segments",
    ])
    .output(hlsPath)
    .on("start", () => console.log(`${cam.name} streaming started...`))
    .on("error", (err) => console.error(`${cam.name} error:`, err.message))
    .run();
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/player", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "player.html"));
});

const PORT = 3000;
app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
